export type TemplateCategoryKey =
  | 'lead_followup'
  | 'approval_confirm'
  | 'upcoming_reminder'
  | 'today_reminder'
  | 'grace_reminder'
  | 'payment_alert';

export interface TemplateCategory {
  key: TemplateCategoryKey;
  label: string;
  templates: string[];
}

export const WHATSAPP_TEMPLATE_CATEGORIES: TemplateCategory[] = [
  {
    key: 'lead_followup',
    label: 'Lead Follow-Up / Trial Invite (12)',
    templates: [
      `Hi {{name}}, thanks for visiting *Infinity Gym*! Would you like to book your free trial workout session this week?`,
      `Hello {{name}}! Checking in from *Infinity Gym* regarding your {{goal}} goal. Let us know when you'd like to drop by for a tour!`,
      `Hey {{name}}, our morning and evening batches at *Infinity Gym* have spots open. Ready to start your fitness journey?`,
      `*Infinity Gym* here, {{name}}! We'd love to help you get started on {{goal}}. Reply YES to schedule a free trial session.`,
      `Hi {{name}}, just following up on your inquiry at *Infinity Gym*. Ask us anything about plans, timings, or personal training!`,
      `Good day {{name}}! Come try *Infinity Gym* with a complimentary 1-day pass—let us know what time works best for you.`,
      `Hey {{name}}, our coaches at *Infinity Gym* are ready to build your {{goal}} plan. Want to lock in your trial slot today?`,
      `Hi {{name}}, quick reminder from *Infinity Gym*—we have flexible Monthly, Quarterly, and Yearly plans ready whenever you are!`,
      `Hello {{name}}! Still thinking about joining *Infinity Gym*? Drop in today and meet our trainers in person.`,
      `Hi {{name}}, your fitness goals matter! Book your trial session at *Infinity Gym* this week and experience our equipment firsthand.`,
      `Hey {{name}}, checking back in from *Infinity Gym*! Let us know if you'd like us to reserve a trial spot for you tomorrow.`,
      `Welcome to *Infinity Gym*, {{name}}! Reply with your preferred workout time (Morning/Evening) and we'll set up your trial.`,
    ],
  },
  {
    key: 'approval_confirm',
    label: 'Membership Activated (12)',
    templates: [
      `*Infinity Gym — Membership Active!*\nHi {{name}}, your *{{plan}}* plan is now active.\nValid From: *{{startDate}}*\nValid Until: *{{expiryDate}}*\nScan the Gym Desk QR code at the entrance to log your daily entry.`,
      `Welcome back, {{name}}! Your *{{plan}}* membership at *Infinity Gym* is approved.\nStart: *{{startDate}}* | Expiry: *{{expiryDate}}*\nRemember to scan the entrance QR on each visit!`,
      `Payment confirmed, {{name}}! Your *Infinity Gym* *{{plan}}* plan is active from *{{startDate}}* to *{{expiryDate}}*.\nSee you on the gym floor!`,
      `Great news, {{name}}! Your *{{plan}}* plan has been activated.\nActive Window: *{{startDate}}* → *{{expiryDate}}*\nScan the desk QR code when you walk in.`,
      `*Membership Approved — Infinity Gym*\nHello {{name}}, your payment is verified and your *{{plan}}* plan is live!\nValid Until: *{{expiryDate}}*\nHave a great workout!`,
      `Hi {{name}}, you're all set at *Infinity Gym*! Your *{{plan}}* subscription runs from *{{startDate}}* to *{{expiryDate}}*.\nUse the Desk QR at reception for daily check-in.`,
      `Confirmed! {{name}}, your *Infinity Gym* *{{plan}}* plan is now active.\nStarts: *{{startDate}}*\nExpires: *{{expiryDate}}*\nTrain hard!`,
      `*Infinity Gym Activation Notice*\nDear {{name}}, your *{{plan}}* membership has been approved.\nDates: *{{startDate}}* to *{{expiryDate}}*\nScan the entrance QR code to mark attendance.`,
      `Boom! {{name}}, your *{{plan}}* plan is officially active at *Infinity Gym*.\nValid: *{{startDate}}* – *{{expiryDate}}*\nSee you at your next session!`,
      `Hi {{name}}, thank you for renewing with *Infinity Gym*! Your *{{plan}}* plan is active until *{{expiryDate}}* (started *{{startDate}}*).\nDon't forget to scan the desk QR at entry.`,
      `*Plan Activated!* {{name}}, your *{{plan}}* membership is ready.\nFrom: *{{startDate}}* | Until: *{{expiryDate}}*\nLet's crush your fitness goals at Infinity Gym!`,
      `All verified, {{name}}! Your *Infinity Gym* *{{plan}}* access is active from *{{startDate}}* through *{{expiryDate}}*.\nScan the front-desk QR whenever you arrive.`,
    ],
  },
  {
    key: 'upcoming_reminder',
    label: 'Upcoming Expiry Reminder (12)',
    templates: [
      `*Infinity Gym — Renewal Reminder*\nHi {{name}}, your *{{plan}}* plan expires in *{{days}} day(s)* ({{expiryDate}}).\nRenew early via UPI: {{renewUrl}}`,
      `Hey {{name}}! Just a friendly heads-up — your *{{plan}}* membership ends on *{{expiryDate}}* (*{{days}} day(s)* left).\nRenew anytime here: {{renewUrl}}`,
      `Hi {{name}}, keep your workout streak going! Your *Infinity Gym* *{{plan}}* plan expires in *{{days}} day(s)* ({{expiryDate}}).\nQuick UPI renewal: {{renewUrl}}`,
      `*Upcoming Expiry Notice*\nHello {{name}}, {{days}} day(s) remaining on your *{{plan}}* plan (valid till {{expiryDate}}).\nRenew in 30 seconds: {{renewUrl}}`,
      `Hi {{name}}, your *Infinity Gym* access (*{{plan}}*) is due for renewal on *{{expiryDate}}* (*{{days}} day(s)* away).\nPay via UPI: {{renewUrl}}`,
      `Reminder from *Infinity Gym*: {{name}}, your *{{plan}}* plan wraps up in *{{days}} day(s)* ({{expiryDate}}).\nRenew seamlessly here: {{renewUrl}}`,
      `Hey {{name}}, don't lose your momentum! Only *{{days}} day(s)* left on your *{{plan}}* plan (expires {{expiryDate}}).\nRenew now: {{renewUrl}}`,
      `*Infinity Gym Alert:* Hi {{name}}, your *{{plan}}* plan will expire on *{{expiryDate}}* (*{{days}} day(s)* left).\nTap to renew: {{renewUrl}}`,
      `Hello {{name}}, quick reminder that your *{{plan}}* membership expires in *{{days}} day(s)* on *{{expiryDate}}*.\nUPI renewal link: {{renewUrl}}`,
      `Hi {{name}}! Your *{{plan}}* plan at *Infinity Gym* has *{{days}} day(s)* remaining (until {{expiryDate}}).\nRenew ahead of time: {{renewUrl}}`,
      `Fitness check-in, {{name}}! Your *{{plan}}* plan expires in *{{days}} day(s)* ({{expiryDate}}).\nRenew in seconds via UPI: {{renewUrl}}`,
      `Hi {{name}}, your *Infinity Gym* *{{plan}}* membership is nearing expiry (*{{expiryDate}}* — {{days}} day(s) left).\nRenew here: {{renewUrl}}`,
    ],
  },
  {
    key: 'today_reminder',
    label: 'Expires Today Reminder (12)',
    templates: [
      `*Infinity Gym — Expires Today*\nHi {{name}}, your *{{plan}}* plan expires *TODAY* ({{expiryDate}}).\nRenew now via UPI: {{renewUrl}}`,
      `Hey {{name}}! Today ({{expiryDate}}) is the final day of your *{{plan}}* plan at *Infinity Gym*.\nRenew in seconds: {{renewUrl}}`,
      `*Final Day Notice:* Hi {{name}}, your *{{plan}}* membership ends *TODAY* ({{expiryDate}}).\nPay via UPI to continue seamlessly: {{renewUrl}}`,
      `Hi {{name}}, your *Infinity Gym* *{{plan}}* plan is valid only until *TODAY* ({{expiryDate}}).\nRenew here: {{renewUrl}}`,
      `Reminder, {{name}}: your *{{plan}}* plan expires *TODAY* ({{expiryDate}}). Keep your workouts uninterrupted!\nRenew now: {{renewUrl}}`,
      `Hello {{name}}! Your *{{plan}}* membership concludes *TODAY* ({{expiryDate}}).\nQuick UPI renewal: {{renewUrl}}`,
      `Heads up {{name}} — your *Infinity Gym* *{{plan}}* plan expires *TODAY* ({{expiryDate}}).\nRenew right here: {{renewUrl}}`,
      `*Infinity Gym Alert:* {{name}}, today ({{expiryDate}}) is the last day of your *{{plan}}* plan.\nTap to renew via UPI: {{renewUrl}}`,
      `Hi {{name}}, don't miss a session! Your *{{plan}}* plan ends *TODAY* ({{expiryDate}}).\nRenew now: {{renewUrl}}`,
      `Final reminder for today, {{name}}: your *{{plan}}* plan expires *TODAY* ({{expiryDate}}).\nRenew seamlessly: {{renewUrl}}`,
      `Hey {{name}}, your *Infinity Gym* *{{plan}}* access expires *TODAY* ({{expiryDate}}).\nComplete your UPI renewal here: {{renewUrl}}`,
      `Hi {{name}}, your *{{plan}}* membership reaches expiry *TODAY* ({{expiryDate}}).\nRenew in 30 seconds: {{renewUrl}}`,
    ],
  },
  {
    key: 'grace_reminder',
    label: '7-Day Grace Window Reminder (12)',
    templates: [
      `*Infinity Gym — Grace Period*\nHi {{name}}, your *{{plan}}* plan expired on {{expiryDate}}. You have *{{days}} day(s)* left in the 7-day grace window to renew continuously!\nRenew via UPI: {{renewUrl}}`,
      `Hey {{name}}, your *{{plan}}* plan expired on {{expiryDate}}, but you're in the 7-day grace period (*{{days}} day(s)* left).\nRenew now to keep continuous dates: {{renewUrl}}`,
      `Hi {{name}}! You still have *{{days}} day(s)* left in your grace window (expired {{expiryDate}}). Renew your *{{plan}}* plan now without losing continuity: {{renewUrl}}`,
      `*Grace Window Reminder:* {{name}}, your *{{plan}}* plan expired on {{expiryDate}}. *{{days}} day(s)* remain before gym check-in locks.\nRenew here: {{renewUrl}}`,
      `Hi {{name}}, your *Infinity Gym* *{{plan}}* plan is in its grace period (*{{days}} day(s)* left since {{expiryDate}}).\nRenew via UPI: {{renewUrl}}`,
      `Don't lose your continuous renewal dates, {{name}}! Only *{{days}} day(s)* left in your grace window (expired {{expiryDate}}).\nRenew now: {{renewUrl}}`,
      `Hello {{name}}, your *{{plan}}* membership expired on {{expiryDate}}. Renew within the next *{{days}} day(s)* to stay active!\nUPI link: {{renewUrl}}`,
      `*Infinity Gym Notice:* {{name}}, you have *{{days}} day(s)* left in the 7-day grace period for your *{{plan}}* plan.\nRenew in seconds: {{renewUrl}}`,
      `Hey {{name}}, quick reminder — your *{{plan}}* plan expired {{expiryDate}}. *{{days}} grace day(s)* left before access pauses.\nRenew here: {{renewUrl}}`,
      `Hi {{name}}, renew your *Infinity Gym* *{{plan}}* plan within *{{days}} day(s)* (expired {{expiryDate}}) to continue seamlessly from your expiry date!\nPay via UPI: {{renewUrl}}`,
      `Grace Period Alert for {{name}}: *{{days}} day(s)* remaining on your *{{plan}}* renewal window (expired {{expiryDate}}).\nRenew now: {{renewUrl}}`,
      `Hi {{name}}, we miss you at *Infinity Gym*! Your *{{plan}}* plan expired {{expiryDate}} (*{{days}} day(s)* left in grace period).\nRenew via UPI: {{renewUrl}}`,
    ],
  },
  {
    key: 'payment_alert',
    label: 'Admin Payment Alert (12)',
    templates: [
      `*Infinity Gym — New Payment Alert*\nID: *{{shortCode}}*\nMember: {{name}} ({{phone}})\nPlan: {{plan}} — ₹{{amount}}`,
      `New UPI payment received at *Infinity Gym*! Ref: *{{shortCode}}* | From: {{name}} ({{phone}}) | Amount: *₹{{amount}}* ({{plan}})`,
      `Heads up Admin — *{{name}}* just submitted ₹{{amount}} for *{{plan}}*. Code: *{{shortCode}}*`,
      `*Payment Verification Needed ({{shortCode}})*\nMember: {{name}} ({{phone}})\nPackage: {{plan}} (₹{{amount}})`,
      `UPI Renewal Alert — *Infinity Gym*: {{name}} paid *₹{{amount}}* for {{plan}}. ID: *{{shortCode}}*`,
      `New payment proof uploaded! Ref: *{{shortCode}}* • ₹{{amount}} ({{plan}}) from {{name}}`,
      `Admin Notification: *{{shortCode}}* — {{name}} submitted ₹{{amount}} for {{plan}}.`,
      `Incoming Membership Payment — *Infinity Gym*\nCode: *{{shortCode}}* | {{name}} | {{plan}} — ₹{{amount}}`,
      `Hey Admin, *{{name}}* is waiting for approval on *{{shortCode}}* (₹{{amount}}, {{plan}}).`,
      `Payment Request *{{shortCode}}* received from {{name}} ({{phone}}) — {{plan}} • ₹{{amount}}.`,
      `Infinity Gym Billing Alert: *{{name}}* uploaded payment proof (*{{shortCode}}*) for {{plan}} — ₹{{amount}}.`,
      `Fresh Payment Submission — *{{shortCode}}*\nMember: {{name}} | Amount: ₹{{amount}} | Plan: {{plan}}`,
    ],
  },
];
