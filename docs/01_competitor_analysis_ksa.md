# 4DCall — Competitor Analysis (KSA Core Set)

Version: 0.2 | Date: 2026-11-02 | Status: Draft | Owner: PM / BA
v0.1 contained errors about Hatif and ZIWO. Corrected below. Feature-level detail now lives in 02_feature_inventory.md (authoritative).

## 1. Scope decision (D-015)
Core set for KSA: Hatif, Maqsam, Bevatel, ZIWO. Quo is secondary reference only (shared-inbox UX).

## 2. Evidence standard
A = vendor's own site or vendor-authored store listing. R = third party. "-" = not found, not proof of absence. Nothing is Observed yet (no trials).

## 3. Profiles

### Bevatel
- Saudi company; HQ Riyadh per directories; founded 2006 per one directory (another says 2010; unresolved).
- Suite (A): Cloud Call Center, Business Chat (WhatsApp + Messenger, Instagram, Telegram, live chat, email), Smart Beva AI voice agent, SMS, Unified Communications Workspace, Cloudline (one number across a team), CRM, reports.
- Numbers: 9200 unified and 800 toll-free.
- Claims (A, unverified): CITC/CST licensed, ISO 27001, NCA certified, Meta Business Partner, SAMA-compliant solutions, 15,000+ companies.
- Pricing: "Growth" SAR 169/month on G2 (R); other directories say custom.
- Closest to our MVP scope. Strongest local trust signals.

### Maqsam
- Arabic-first contact center for MENA. Offices listed in KSA, UAE, Jordan. Legal entity Labotic OÜ in footer.
- Official: Voice + WhatsApp natively; WhatsApp chatbot "to be released soon"; Arabic AI (ASR, summary, sentiment, auto-tagging); AI voice agent; BYOC; maps existing 9200/800; custom roles; live and historical dashboards; report generator with scheduled reports; mobile app; 7-day trial; "1,400+ companies" claim.
- Pricing (R): USD 45/user/month telephony; USD 50 with WhatsApp. Sources conflict on low-end seat price. Official pricing page not read.

### ZIWO
- GCC-focused CCaaS, strong enterprise logos on its site.
- Official: Voice + WhatsApp in Conversations; large call-center feature set (IVR, queues, SLA, whisper/listen/coach, predictive dialer, abandoned callback, call masking, agent geolocation); AI Intelligence, AI scorecards; Workflows and chatbot; iOS and Android apps; API, webhooks, websockets; ISO 27001, CST compliance claim, local hosting claim; 99.99% uptime claim.
- Pricing (A): USD 40 per user/month phone system (min 3 users); USD 109 per user/month contact center; WhatsApp processing fees extra; chatbot USD 199/mo; AI from USD 100/mo; AI voice agent USD 0.25/min.
- Arabic interface for agents only "for now" (A).
- Review signals (R): voice quality and CRM integration praised; support and reliability complaints, one review reports a ~2-month outage. Single anecdote, unverified.

### Hatif
- Operator Elsoot Al-Dhaki Co. (store listing). Riyadh per job posting. Hatif's own website not found or read.
- Model (A, store listing): company number in the cloud, team uses it from web and mobile; calls and WhatsApp in one workspace.
- Features (A, store listing): 9200 and 011 numbers in minutes, number transfer, 05 numbers; call routing design per call to an individual or group; phone lists to direct customers to the right person; IVR menus; business hours with automatic responses; shared threads, internal comments, handoffs; built-in CRM notes and contact attributes; AI summaries, transcripts, next-step suggestions, call classification, satisfaction analysis; reporting; API integrations (R, 360dialog case study).
- WhatsApp onboarding via 360dialog (R). 441,000+ conversations in under six months (R, vendor case study).
- Target: startups and SMBs.
- Not found: queues/ACD by name, supervisor live dashboard, public API docs. Not proof of absence.

## 4. Positioning observation (hypothesis)
Hatif is the simplest, ZIWO/Maqsam/Bevatel deeper. Local trust badges favor Bevatel. See 02_feature_inventory.md section 5 for candidate edges (E1 to E4).

## 5. Gaps
- No hands-on trials.
- Hatif's own site not read.
- Maqsam official pricing not read.
- Trust badges and customer counts are vendor claims.

## 6. Next steps
Trials and a scripted scenario per competitor (see 02_feature_inventory.md section 7).

## Sources
See 02_feature_inventory.md.
