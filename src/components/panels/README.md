# Shared panels

Sidebars and panels used by more than one screen live here. They take their data through
props; each module's data, types and logic stay in `src/features/<module>`.

| File | What | Figma |
|---|---|---|
| app-sidebar.tsx + nav-items.ts | Main navigation rail (active item from the URL) | Sidebar, Role=Admin, Size=Short (332:390) |
| conversation-list.tsx | Conversation list: views, search, status, rows | Sidebar 2408:78236 |
| contact-panel.tsx | Customer details: channels, tickets, details, internal chat, notes | Sidebar 2406:65508 |
