import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import pino from 'pino';
import QRCode from 'qrcode';
import { createClient } from '@supabase/supabase-js';
import makeWASocket, {
  Browsers,
  DisconnectReason,
  fetchLatestBaileysVersion,
  makeCacheableSignalKeyStore,
  useMultiFileAuthState,
} from 'baileys';
import { mkdirSync, rmSync } from 'node:fs';
import { runDailyExpiryReminders, scheduleDailyReminders } from './cron.js';
import {
  clearSupabaseAuthState,
  isSupabaseAuthAvailable,
  useSupabaseAuthState,
} from './supabase-auth.js';

const PORT = Number(process.env.PORT || 4000);
const WORKER_SECRET = process.env.WORKER_API_SECRET || '';
const NEXT_APP_URL = process.env.NEXT_APP_URL || 'http://localhost:3000';
const AUTH_DIR = './auth_info_baileys';

const supabase = createClient(
  process.env.SUPABASE_URL || '',
  process.env.SUPABASE_SERVICE_ROLE_KEY || '',
  { auth: { autoRefreshToken: false, persistSession: false } }
);

let sock = null;
let isStarting = false;
let reconnectTimer = null;
let connectionState = {
  connected: false,
  phone: null,
  qrDataUrl: null,
};

function toJid(phone) {
  const digits = String(phone).replace(/\D/g, '');
  return `${digits}@s.whatsapp.net`;
}

let sendQueue = Promise.resolve();
let hasSentMessage = false;

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function withTimeout(promise, ms, label) {
  return Promise.race([
    promise,
    new Promise((_, reject) =>
      setTimeout(() => reject(new Error(`${label} timed out after ${ms}ms`)), ms)
    ),
  ]);
}

function sendWhatsApp(
  phone,
  message,
  messageType = 'general',
  userId = null,
  { skipDelay = false } = {}
) {
  const task = sendQueue.then(async () => {
    if (!sock || !connectionState.connected) {
      console.warn('[WA] Cannot send message; WhatsApp is not connected.');
      return false;
    }
    if (hasSentMessage && !skipDelay) {
      // Randomize 4s–12s delay between consecutive bulk WhatsApp messages
      const delayMs = 4000 + Math.floor(Math.random() * 8000);
      await sleep(delayMs);
    }
    try {
      const jid = toJid(phone);
      await withTimeout(sock.sendMessage(jid, { text: message }), 15000, 'sendMessage');
      hasSentMessage = true;
      await supabase.from('whatsapp_logs').insert({
        user_id: userId,
        phone: String(phone),
        message_type: messageType,
        message_preview: message.slice(0, 180),
        status: 'sent',
      });
      return true;
    } catch (err) {
      console.error('[WA] Send error:', err?.message || err);
      return false;
    }
  });
  sendQueue = task.catch(() => false);
  return task;
}

async function handleIncomingText(senderJid, text) {
  const match = text.trim().match(/^(APPROVE|REJECT)\s+(PAY-\d+)$/i);
  if (!match) return;

  const action = match[1].toLowerCase();
  const shortCode = match[2].toUpperCase();

  // Verify sender is the configured admin WhatsApp number
  const { data: settings } = await supabase
    .from('gym_settings')
    .select('admin_whatsapp_number')
    .eq('id', 1)
    .single();

  const adminDigits = (settings?.admin_whatsapp_number || '').replace(/\D/g, '');
  const senderDigits = senderJid.split('@')[0].split(':')[0].replace(/\D/g, '');

  if (adminDigits && !senderDigits.endsWith(adminDigits) && !adminDigits.endsWith(senderDigits)) {
    console.warn(`[WA] Ignored command from non-admin ${senderDigits}`);
    return;
  }

  try {
    const res = await fetch(`${NEXT_APP_URL}/api/worker/whatsapp-command`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-worker-secret': WORKER_SECRET,
      },
      body: JSON.stringify({ action, shortCode }),
    });
    const data = await res.json().catch(() => ({}));

    const reply = res.ok
      ? action === 'approve'
        ? `Approved *${shortCode}*. Active until *${data.expiryDate}*.`
        : `Rejected *${shortCode}*.`
      : `Could not process ${shortCode}: ${data.error || 'Unknown error'}`;

    await sock.sendMessage(senderJid, { text: reply });
  } catch (err) {
    console.error('[WA] Command forward failed:', err?.message || err);
  }
}

async function startWhatsApp() {
  if (isStarting) return;
  isStarting = true;

  if (reconnectTimer) {
    clearTimeout(reconnectTimer);
    reconnectTimer = null;
  }

  try {
    // Clean up any previous socket before opening a new one to prevent session conflicts (440)
    if (sock) {
      try {
        sock.ev.removeAllListeners();
        sock.end(undefined);
      } catch {
        // ignore cleanup errors
      }
      sock = null;
    }

    const logger = pino({ level: 'silent' });
    const useDbAuth = await isSupabaseAuthAvailable(supabase);
    let state;
    let saveCreds;
    if (useDbAuth) {
      ({ state, saveCreds } = await useSupabaseAuthState(supabase));
      console.log('[WA] Using Supabase persistent auth state.');
    } else {
      mkdirSync(AUTH_DIR, { recursive: true });
      ({ state, saveCreds } = await useMultiFileAuthState(AUTH_DIR));
      console.warn(
        '[WA] whatsapp_auth_state table not found in Supabase; falling back to local files (ephemeral on Render).'
      );
    }
    const { version } = await fetchLatestBaileysVersion();

    const currentSock = makeWASocket({
      version,
      browser: Browsers.ubuntu('Chrome'),
      auth: {
        creds: state.creds,
        keys: makeCacheableSignalKeyStore(state.keys, logger),
      },
      logger,
      syncFullHistory: false,
      markOnlineOnConnect: false,
      generateHighQualityLinkPreview: false,
    });
    sock = currentSock;

    currentSock.ev.on('creds.update', async () => {
      try {
        await saveCreds();
      } catch (err) {
        console.error('[WA] Failed to save creds:', err?.message || err);
      }
    });

    currentSock.ev.on('connection.update', async (update) => {
      if (sock !== currentSock) return;
      const { connection, lastDisconnect, qr } = update;

      if (qr) {
        connectionState.connected = false;
        connectionState.qrDataUrl = await QRCode.toDataURL(qr, { width: 260, margin: 2 });
        console.log('[WA] New QR code generated. Scan from Admin CRM -> WhatsApp Settings.');
      }

      if (connection === 'open') {
        connectionState.connected = true;
        connectionState.qrDataUrl = null;
        connectionState.phone = currentSock.user?.id?.split(':')[0] || null;
        console.log('[WA] Connected as', connectionState.phone);
      }

      if (connection === 'close') {
        connectionState.connected = false;
        const statusCode = lastDisconnect?.error?.output?.statusCode;
        const isLoggedOut =
          statusCode === DisconnectReason.loggedOut ||
          statusCode === DisconnectReason.badSession;

        console.log('[WA] Connection closed. Status:', statusCode, 'LoggedOut:', isLoggedOut);

        if (isLoggedOut) {
          connectionState.phone = null;
          connectionState.qrDataUrl = null;
          rmSync(AUTH_DIR, { recursive: true, force: true });
          await clearSupabaseAuthState(supabase);
          reconnectTimer = setTimeout(() => startWhatsApp(), 1500);
        } else {
          const delay = statusCode === DisconnectReason.restartRequired ? 500 : 3000;
          reconnectTimer = setTimeout(() => startWhatsApp(), delay);
        }
      }
    });

    currentSock.ev.on('messages.upsert', async ({ messages, type }) => {
      if (type !== 'notify') return;
      for (const msg of messages) {
        if (!msg.message) continue;
        const text =
          msg.message.conversation ||
          msg.message.extendedTextMessage?.text ||
          '';
        if (text && msg.key.remoteJid) {
          await handleIncomingText(msg.key.remoteJid, text);
        }
      }
    });
  } finally {
    isStarting = false;
  }
}

const app = express();
app.use(cors());
app.use(express.json());

app.get('/', (_req, res) => {
  res.json({ ok: true, service: 'infinity-gym-whatsapp' });
});

app.get('/health', (_req, res) => {
  res.json({ ok: true });
});

app.use((req, res, next) => {
  if (WORKER_SECRET && req.headers['x-worker-secret'] !== WORKER_SECRET) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  next();
});

app.get('/status', (_req, res) => {
  res.json(connectionState);
});

app.post('/send', async (req, res) => {
  const { phone, message, messageType, userId } = req.body || {};
  if (!phone || !message) {
    return res.status(400).json({ error: 'phone and message are required' });
  }
  if (!sock || !connectionState.connected) {
    return res.status(503).json({ error: 'WhatsApp is not connected. Please scan QR first.' });
  }
  const ok = await sendWhatsApp(phone, message, messageType, userId, { skipDelay: true });
  if (!ok) {
    return res.status(503).json({ error: 'WhatsApp failed to send message. Please retry.' });
  }
  res.json({ ok: true });
});

app.post('/reconnect', async (_req, res) => {
  startWhatsApp().catch((err) => console.error('[WA] Reconnect error:', err));
  res.json({ ok: true });
});

app.post('/logout', async (_req, res) => {
  try {
    if (sock) await sock.logout();
  } catch {
    // ignore
  }
  rmSync(AUTH_DIR, { recursive: true, force: true });
  await clearSupabaseAuthState(supabase);
  connectionState = { connected: false, phone: null, qrDataUrl: null };
  setTimeout(() => startWhatsApp(), 1000);
  res.json({ ok: true });
});

app.post('/run-reminders', async (_req, res) => {
  const result = await runDailyExpiryReminders({
    supabase,
    sendWhatsApp,
    appUrl: NEXT_APP_URL,
  });
  res.json(result);
});

app.listen(PORT, () => {
  console.log(`[Worker] Listening on port ${PORT}`);
  startWhatsApp().catch((err) => console.error('[WA] Startup error:', err));
  scheduleDailyReminders({ supabase, sendWhatsApp, appUrl: NEXT_APP_URL });
});
