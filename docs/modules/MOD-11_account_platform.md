# MOD-11 · Account & Platform

Version 0.1 · 3 Nov 2026 · Draft · Owner: PM / Eng Lead
Catalog: §13 · Sitemap: section 16 · Decisions: D-014, D-016

## 1. Purpose
The subscription and the platform around the product: billing and usage, integrations, API and webhooks, security, data and privacy, system status.

## 2. Users and access
Owner/Admin. Permissions in **General settings** [Fig]: integrations, API access, webhooks, billing, security, authentication, password policies.

## 3. Scope by phase
| Feature | Phase |
|---|---|
| Billing: plan, seats, invoices, payment method | P1 |
| Usage: call minutes, messages, Meta free allowance, AI usage balance | P1 (basic) / TBD for AI metering (D-014) |
| Integrations: CRM/helpdesk, Salla/Zid, Zapier | TBD |
| API keys, public API with rate limits | P2 |
| Webhooks | P2 |
| Security: password policy, 2FA, sessions, login history | P1 (basic) |
| SSO | Later |
| Data & privacy: residency info, retention link, export & delete requests | P1 |
| System status | P2 |

## 4. Key flows
- **Upgrade plan / add seats** → billing → confirm → invoice.
- **Usage running low** → warning on Admin home and by email; top-up if usage-based (D-014).
- **Create API key** → name, scopes → shown once → revoke.
- **Data export request** → background job → download link (Admin only).

## 5. Business rules
- API rate limits per workspace, documented (Hatif: 120/min, 429 + Retry-After).
- API keys scoped and revocable; usage logged.
- Data hosted in KSA (D-016, to confirm with provider).

## 6. Open questions
1. Seat-based only, or seat + usage (D-014)?
2. Which integrations first?
3. 2FA mandatory for admins?
