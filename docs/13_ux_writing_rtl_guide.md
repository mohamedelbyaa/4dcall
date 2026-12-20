# 4DCall — UX Writing, Terminology and Arabic / RTL Guide

Version 0.1 · 3 Nov 2026 · Owner: Design · Related: D-012 (Arabic/RTL), 12_states_guide

## 1. Voice
- **Clear, short, from the user's side.** Name things the way an agent or supervisor says them, not the way the system is built ("Assign to me", not "Set owner_id").
- **Professional Saudi business Arabic** in the Arabic UI: Modern Standard Arabic with plain, common words. No Egyptian or other dialect in the product. Marketing may use light Saudi expressions; the product does not.
- **Active voice; a button says what happens**: "Publish flow" → toast "Flow published".
- **Errors**: what happened + how to fix. No blame, no apology, no raw codes alone.
- **Numbers and times**: always with units and time zone where it matters ("Avg. wait 0:42 · Asia/Riyadh").

## 2. Capitalization and punctuation (English)
- Sentence case everywhere: "Create ticket", "Service level", not "Create Ticket".
- No full stop on buttons, labels, titles; full stop on sentences in body and messages.
- Use "and" not "&" in UI labels (except product-defined names).

## 3. Core terminology (one term per concept)
| Concept | English (UI) | Arabic (UI) | Don't use |
|---|---|---|---|
| The hub screen | Chat center | مركز المحادثات | Inbox, Channels page |
| A thread with one customer | Conversation | محادثة | Chat, Ticket (for threads) |
| A message | Message | رسالة | — |
| Internal note | Internal note | ملاحظة داخلية | Private message, comment |
| Customer record | Contact | جهة اتصال / عميل* | Lead (unless pipeline), Customer profile |
| Phone, email, social handle of a contact | Identity / Linked channels | قنوات العميل المرتبطة | — |
| Merge two contacts | Merge contacts | دمج جهات الاتصال | Combine, join |
| A follow-up work item | Ticket | تذكرة | Case, issue, incident |
| Ticket made from messages | Create ticket from messages | إنشاء تذكرة من الرسائل | Convert to ticket |
| Help request to 4DCall | Contact 4DCall support | التواصل مع دعم 4DCall | Ticket (avoid confusion) |
| Waiting line for calls | Queue | قائمة الانتظار | Ring group (different thing) |
| Agent availability | Status: Available, Busy, Break, Offline, After-call work | الحالة: متاح، مشغول، استراحة، غير متصل، ما بعد المكالمة | Online/offline only |
| Call path | Call flow | مسار المكالمة | IVR (only for the menu step) |
| Menu step | IVR menu | قائمة الرد الآلي | — |
| Publish | Publish | نشر | Activate, deploy |
| Validation issues | Issues | مشكلات | Errors (unless blocking failure) |
| Service level agreement | SLA | مستوى الخدمة (SLA) | — |
| Supervisor live actions | Listen · Whisper · Barge | استماع · همس · مداخلة | Spy, monitor |
| Transcript / summary | Transcript · Summary | النص المكتوب للمكالمة · ملخص | Script |
| Automation path | Automation flow | مسار أتمتة | Workflow, bot (unless AI agent) |
| AI assistant that talks to customers | AI agent | الموظف الذكي | Bot, chatbot |
| Team / department | Team · Department | فريق · قسم | Group |
*Pick one Arabic term for Contact and use it everywhere; proposal: **عميل** in agent screens, **جهات الاتصال** for the list page title.

## 4. Message patterns
| Pattern | English | Arabic |
|---|---|---|
| Success toast | "Ticket INC-1042 created" | "تم إنشاء التذكرة INC-1042" |
| Confirm destructive | "Disconnect WhatsApp? New messages will stop. History stays." [Disconnect] [Cancel] | "فصل واتساب؟ ستتوقف الرسائل الجديدة ويبقى السجل." [فصل] [إلغاء] |
| Blocked by rule | "Send a template: the 24-hour window has closed." | "أرسل قالبًا: انتهت مهلة الـ 24 ساعة." |
| Validation | "2 issues to fix before publishing" | "مشكلتان يجب حلهما قبل النشر" |
| No permission | "You don't have access to this. Ask an admin." | "لا تملك صلاحية الوصول. تواصل مع المسؤول." |
| Empty | "No tickets yet. Create one from a conversation or here." | "لا توجد تذاكر بعد. أنشئ تذكرة من محادثة أو من هنا." |

## 5. Arabic grammar rules in the UI
- **Plurals**: Arabic has singular, dual and plural forms. Never "{n} رسائل" for all n. Use ICU plural rules: 1 → "رسالة واحدة", 2 → "رسالتان", 3–10 → "{n} رسائل", 11+ → "{n} رسالة".
- **Gender**: address users in a neutral way; prefer nouns and infinitives over gendered imperatives where possible ("إنشاء تذكرة" not "أنشئ/أنشئي").
- **No concatenated sentences** built from fragments; translate whole strings with placeholders.
- **No letter-spacing / tracking on Arabic text**; it breaks joined letters. No all-caps equivalents.

## 6. RTL layout rules
- Mirror the layout: sidebar on the right, back arrows point right, progress and steps run right to left.
- Use logical CSS properties (margin-inline-start, padding-inline-end) — never left/right.
- **Do not mirror**: phone numbers, times, numbers, media controls (play), logos, charts' time axis (stays left → right is acceptable in Arabic dashboards; decide once and use it everywhere — proposal: keep LTR time axis), code, URLs, email addresses.
- Phone numbers and IDs inside Arabic text: wrap in LTR isolation (`<bdi>` / unicode isolates) so "+966 11 520 1856" never reorders.
- Mixed Arabic + English in a message (customers code-switch): render with `dir="auto"` per message bubble.
- Icons with direction (arrow, send, reply) are mirrored; icons without direction (search, bell) are not.
- Test every screen in Arabic with long strings: Arabic labels are often 20–30% wider than English.

## 7. Numerals, dates, time
- Digits: Western digits (0–9) in both languages (common in Saudi business software) — decide once; do not mix Arabic-Indic and Western on the same screen.
- Dates: Gregorian by default; Hijri optional per org setting. Format "12 Oct 2026" / "12 أكتوبر 2026"; avoid ambiguous 10/12/2026.
- Time: 24-hour or 12-hour per org setting; always show time zone on reports.
- Currency: "SAR 120" / "120 ر.س".

## 8. Checklist before hand-off
- [ ] All strings in both languages, no hard-coded text in designs
- [ ] Plurals use ICU rules
- [ ] RTL mirror checked; numbers and phone numbers isolated
- [ ] Terms match §3
- [ ] Empty, error, no-permission copy written (12_states_guide)
