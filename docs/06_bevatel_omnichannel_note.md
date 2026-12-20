# Bevatel — how it handles omnichannel (calls + WhatsApp)

Version 0.1 · 3 Nov 2026 · Source: bevatel.com, blog.bevatel.com, support.bevatel.com, docs.bevatel.com (all Advertised/A). No trial yet.

## Short answer
Bevatel is NOT built around Hatif's idea of one thread per customer that holds calls and WhatsApp together. Bevatel is a telecom provider (9200 numbers, SMS, Cloudline) selling a suite of separate products: Cloud Call Center, Business Chat (WhatsApp + other chat channels), CRM, AI voice agent (Smart Beva), plus a newer "Unified Communications Workspace" that puts calls and conversations on one screen.

## Voice
- Cloud Call Center: IVR, call waiting/queue, automatic call distribution, live panel with waiting lists, supervisor listen / private direction (whisper) / withdraw / end call, agent states (available, busy, meeting, on call, break), recordings kept 1 month in packages, CRM/ERP integration as API add-on. (bevatel.com/cloud-call-center)
- No mention of WhatsApp, transcription or tickets on the call center pages.
- Agents use a Webphone inside the platform; users switch between workspaces and "services" from the sidebar (support KB "How to log in and navigate workspaces"). This suggests calls and chat are separate services in one shell.

## Chat (Business Chat)
- One unified inbox for WhatsApp, Instagram, Messenger, Telegram, live chat, email.
- Features listed in their user guide: contacts, segments, conversation routing, folders, priority, custom attributes, pre-chat form, workflow, campaigns, CSAT, reports, canned responses; integrations Dialogflow, Dyte, Google Translate, OpenAI, webhook.
- Conversation statuses Open / Pending (bot) / Snoozed / Resolved; private notes; transfer with full history.
- Customer identity: live chat identifies contacts by email (SDK setUser, pre-chat form, email prompt); WhatsApp by phone. Blog says staff can "merge conversations from different channels into a single conversation thread" — a manual merge, not automatic.
- Inference (not stated by Bevatel): the docs structure, status model, "self-hosted installation" notes and integration list match the open-source Chatwoot platform. If true, each channel is a separate inbox with its own conversations, the contact profile lists conversations from several inboxes, and cross-channel linking is manual merge.
- HubSpot integration logs WhatsApp contacts (name, phone, source) into HubSpot; no call logging mentioned.

## What this means for 4DCall
1. Bevatel has the contact-center depth Hatif lacks (queue, supervisor, agent states). It is the closer competitor on C1.
2. Its omnichannel is "many channels in one inbox", not "one customer, one thread, calls included". No evidence that a call appears inside the chat thread or that calls are transcribed.
3. Identity across channels relies on email/phone per channel plus manual merge — the same problem described in MOD-02. Our edge: automatic phone-anchored linking, merge suggestions, and call transcript + summary inside the same thread (D-026).
4. The "Unified Communications Workspace" may close part of this gap. Needs a demo to check: does a call show in the chat thread? one contact across call + WhatsApp? transcription?
