import {
  Activity,
  type AppIcon,
  Brodcast,
  Buildings2,
  Card,
  Chart2,
  Cpu,
  Headphone,
  Home2,
  Messages2,
  Profile2User,
  Setting4,
  Ticket,
  User,
  VolumeHigh,
} from "@/components/icons";

export interface NavItem {
  key: string; // message key under "Nav"
  href: string;
  icon: AppIcon;
  dot?: boolean; // unread indicator
}

// Order and grouping from the Demo file sidebar (Home · Work · Monitor · Build · Admin).
// Role-based filtering (D-025) comes with the permissions layer.
export const navGroups: NavItem[][] = [
  [{ key: "home", href: "/home", icon: Home2 }],
  [
    { key: "chat", href: "/chat", icon: Messages2, dot: true },
    { key: "tickets", href: "/tickets", icon: Ticket, dot: true },
    { key: "contacts", href: "/contacts", icon: Profile2User },
  ],
  [
    { key: "live", href: "/live", icon: Activity },
    { key: "agents", href: "/agents", icon: User },
    { key: "quality", href: "/quality", icon: Headphone },
    { key: "analytics", href: "/analytics", icon: Chart2 },
  ],
  [
    { key: "channels", href: "/channels", icon: Brodcast },
    { key: "automation", href: "/automation", icon: Cpu },
    { key: "campaigns", href: "/campaigns", icon: VolumeHigh },
  ],
  [
    { key: "billing", href: "/billing", icon: Card },
    { key: "settings", href: "/settings", icon: Setting4 },
    { key: "organization", href: "/organization", icon: Buildings2 },
    { key: "account", href: "/account", icon: Card },
  ],
];
