# 4DCall — UI States Guide

Version 0.1 · 3 Nov 2026 · Owner: Design
Every screen is designed in all the states below before it is handed off. Copy follows 13_ux_writing_rtl_guide.

## 1. Standard states (all screens)
| State | When | Pattern | Example copy |
|---|---|---|---|
| Loading | Data is being fetched | Skeleton of the final layout; no spinners on full pages; keep filters usable | — |
| Empty — first use | Nothing exists yet | Short title, one line on what will appear, one primary action | "No call flows yet. Create one to route calls from your number." [Create call flow] |
| Empty — filtered | Filters return nothing | Say which filters, offer to clear | "No conversations match these filters." [Clear filters] |
| Empty — all done | The user's queue is clear | Positive, no action needed | "You're all caught up." |
| Error — load failed | Request failed | What failed + retry; keep last good data if any | "We couldn't load tickets. Check your connection and try again." [Retry] |
| Error — action failed | Save/send failed | Inline at the control; keep the user's input | "Message not sent: WhatsApp's 24-hour window has closed. Send a template instead." |
| No permission | Role lacks access | Say it plainly and who can help; never a blank page | "You don't have access to call flows. Ask an admin." |
| Lost permission mid-session | Role changed | Close the screen, toast | "Your access changed. This page is no longer available." |
| Partial data | Provider delay or partial import | Banner above the data | "Calls after 14:20 may be missing while we catch up." |
| Offline | Browser offline | Global banner; disable send/call | "You're offline. Calls and messages will resume when you reconnect." |
| Stale / live | Live views | "Updated 5 s ago" + live dot; amber after 30 s without update | — |

## 2. Module-specific states

### Chat center
| Element | States |
|---|---|
| Message | Sending · Sent · Delivered · Read · Failed (reason + Retry) |
| Composer | Free text allowed · Template only (24 h closed) · Channel disconnected (pick another channel) · Read-only (no permission) |
| Call card | Ringing · In progress (live timer) · Ended → Transcribing… · Ready · Transcript unavailable (Retry, recording still plays) · No recording (recording off) |
| Thread | Assigned to me · Assigned to someone else (banner, read or reply per scope) · Unassigned (Assign to me) · Being reassigned while drafting (draft kept, warning) |
| Identity | Linked to phone · Not linked to a phone (banner: Ask for phone / Link to contact) · Merge suggested |
| SLA chip | On time · At risk (≥ 80% of target) · Breached · Paused (outside hours) |

### Softphone
| States | Mic permission missing (blocking, how to fix) · Offline · Available · Incoming (ring) · Connecting · Active · On hold · Transferring · ACW (countdown) · Call failed (provider error) |

### Call flows / automation flows
| States | Draft · Draft with issues (count, list by node) · Ready to publish · Published (version, date) · Published with a newer draft · Number has no published flow (alert) |
| Node | Unconfigured · Configured · Error (red outline + message) |

### Tickets
| States | New · Open · In progress · Waiting on customer (SLA paused) · Escalated · Resolved · Closed · Reopened · Overdue (badge) |

### Channels
| States | Not connected · Connecting · Connected · Degraded (token expiring, quality low) · Failed (reason, Reconnect) · Disconnected (history kept) |
| WhatsApp template | Draft · Submitted · Approved · Rejected (Meta's reason) · Paused |

### Live / wallboard
| States | Live · Delayed (amber) · Disconnected (red, last update time) · No agents online · Queue empty |

### Analytics
| States | Ready · Updating · No data for period ("—", not 0) · Partial data banner · Export: Processing · Completed · Failed |

### Imports and merges
| Import | Mapping · Preview (with duplicates and errors) · Importing (progress) · Done (created / updated / skipped report) · Failed |
| Merge | Suggested · Confirming (field conflicts) · Merged (Undo for 10 s, then Unmerge in history) |

## 3. Rules
1. Never show a blank screen: every state has a title and a next step.
2. Errors say what happened and how to fix it; no codes alone, no apologies.
3. Keep the user's input on any failure.
4. Destructive actions (delete, disconnect, unmerge, publish a flow) ask for confirmation inside the page, naming the object.
5. Live data always shows freshness; historical data shows the period and time zone.
