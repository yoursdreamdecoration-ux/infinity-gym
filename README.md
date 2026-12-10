# Infinity Gym — CRM & Subscription Management

Full-stack Gym CRM and Member Portal with:
- **Email Registration & Login** (Supabase Auth)
- **Dynamic UPI QR Payments** (exact package amount + UTR / Screenshot proof)
- **WhatsApp QR-Scan Integration** (`whatsapp-worker` using Baileys)
- **Dual Admin Approval** (1-click in CRM or reply `APPROVE PAY-XXXX` on WhatsApp)
- **7-Day Grace Renewal Logic** (payments within 7 days after expiry continue seamlessly from the old expiry date)
- **Daily Auto WhatsApp Reminders** (starts 5 days before expiry through the 7-day grace window)
- **Member Self Check-In** (Gym Desk QR code at entrance)

---

## Setup Guide

### 1. Supabase Setup
1. Create a new project on [Supabase](https://supabase.com).
2. Open the **SQL Editor** and run [`supabase/schema.sql`](supabase/schema.sql).
3. Copy your **Project URL**, **Anon Key**, and **Service Role Key** from **Project Settings → API**.

### 2. Configure Environment Variables
1. In `web/`, copy `.env.local.example` to `.env.local` and fill in your Supabase keys and `WORKER_API_SECRET`.
2. In `whatsapp-worker/`, copy `.env.example` to `.env` and fill in the same `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, and `WORKER_API_SECRET`.

### 3. Run Locally
Open two terminals:

**Terminal 1 (Next.js Web App):**
```bash
cd web
npm run dev
```

**Terminal 2 (WhatsApp Worker):**
```bash
cd whatsapp-worker
npm start
```

### 4. Make Your Brother an Admin & Link WhatsApp
1. Register an account at `http://localhost:3000`.
2. In Supabase **Table Editor → `profiles`**, change his `role` from `member` to `admin`.
3. Log in and go to `/admin` → **WhatsApp & UPI Settings**:
   - Scan the WhatsApp QR code using **WhatsApp → Linked Devices**.
   - Enter his **Gym UPI ID** and **Admin WhatsApp Number** (e.g. `919876543210`) and save.
4. Go to **Gym Entries & Desk QR** to print the Desk Check-In QR code for the gym entrance.
