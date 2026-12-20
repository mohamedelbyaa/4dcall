import type { IconProps } from "iconsax-reactjs";
import { Call, Instagram, MagicStar, Messenger, Whatsapp } from "./index";
import type { Channel } from "@/features/chat-center/lib/types";

export function ChannelIcon({ view, ...props }: { view: Channel | "ai" | "all" } & IconProps) {
  switch (view) {
    case "call":
      return <Call {...props} />;
    case "whatsapp":
      return <Whatsapp {...props} />;
    case "instagram":
      return <Instagram {...props} />;
    case "messenger":
      return <Messenger {...props} />;
    case "ai":
      return <MagicStar {...props} />;
    default:
      return null;
  }
}
