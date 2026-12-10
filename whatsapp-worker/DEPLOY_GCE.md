# Deploy `whatsapp-worker` on Google Cloud Compute Engine (GCE)

Using a **Compute Engine `e2-micro` VM** keeps your WhatsApp session (`auth_info_baileys/`) on persistent disk and runs the daily 9:00 AM IST `node-cron` reminders 24/7.

---

## 1. Create the GCE VM
1. Go to **Google Cloud Console → Compute Engine → VM instances → Create instance**.
2. **Name**: `infinity-gym-whatsapp`
3. **Region**: `us-central1` / `us-west1` / `us-east1` (Always Free `e2-micro`) or `asia-south1` (Mumbai, lowest latency for India).
4. **Machine type**: `e2-micro` (2 vCPU, 1 GB RAM).
5. **Boot disk**: Ubuntu 24.04 LTS (Standard persistent disk, 30 GB).
6. **Firewall**: Check **Allow HTTP traffic** and **Allow HTTPS traffic**.
7. Click **Create**, then SSH into the VM.

---

## 2. Install Node.js 22, PM2 & Caddy (for HTTPS)
Run inside your VM SSH terminal:

```bash
sudo apt update && sudo apt upgrade -y
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt install -y nodejs git caddy
sudo npm install -g pm2
```

---

## 3. Upload & Start `whatsapp-worker`
Copy your `whatsapp-worker/` folder to `/opt/infinity-gym-whatsapp` (via `git clone` or `gcloud compute scp`), then:

```bash
cd /opt/infinity-gym-whatsapp
npm install --omit=dev
cp .env.example .env
nano .env
```

Fill in `.env`:
```env
PORT=4000
WORKER_API_SECRET=your-strong-secret-matching-vercel
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-supabase-service-role-key
NEXT_APP_URL=https://your-vercel-app.vercel.app
```

Start with PM2 and enable auto-start on reboot:
```bash
pm2 start ecosystem.config.cjs
pm2 save
pm2 startup
```
*(Run the `sudo env ...` command printed by `pm2 startup`.)*

---

## 4. Enable HTTPS with Caddy (Required for Vercel)
If you don't have a custom domain, use `<YOUR_VM_EXTERNAL_IP>.sslip.io`:

```bash
sudo tee /etc/caddy/Caddyfile > /dev/null <<EOF
<YOUR_VM_EXTERNAL_IP>.sslip.io {
    reverse_proxy localhost:4000
}
EOF
sudo systemctl reload caddy
```

---

## 5. Connect to Vercel (`web/`)
In your Vercel project's **Environment Variables**, set:
- `WHATSAPP_WORKER_URL` = `https://<YOUR_VM_EXTERNAL_IP>.sslip.io`
- `WORKER_API_SECRET` = *(same secret as in `.env` above)*
- `NEXT_PUBLIC_APP_URL` = `https://your-vercel-app.vercel.app`
- `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`

Then open `/admin` → **WhatsApp & UPI Settings** and scan the QR code once!
