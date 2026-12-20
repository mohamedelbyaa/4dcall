import { forwardRef, type ComponentType } from "react";
import * as Iconsax from "iconsax-reactjs";
import type { IconProps } from "iconsax-reactjs";

/**
 * App icon set: Iconsax (formerly Vuesax), the library used in the Figma Demo file.
 * Free set only (iconsax-reactjs, MIT). Default style is "Linear" like the design.
 * Use the Iconsax name you see in Figma; add it to the list below if it's missing.
 * Size with classes (size-4 = 16px); colour follows currentColor.
 * Strokes stay 1.5 screen px at any size (see .app-icon in globals.css), so
 * small icons stay sharp instead of thin and broken.
 */
export type AppIcon = ComponentType<IconProps>;

function icon(Source: Iconsax.Icon, name: string): AppIcon {
  const Wrapped = forwardRef<SVGSVGElement, IconProps>(function AppIcon(props, ref) {
    const { className, ...rest } = props;
    return (
      <Source
        ref={ref}
        aria-hidden="true"
        focusable="false"
        className={className ? `app-icon ${className}` : "app-icon"}
        {...rest}
      />
    );
  });
  Wrapped.displayName = name;
  return Wrapped as AppIcon;
}

// Shell + navigation
export const Home2 = icon(Iconsax.Home2, "Home2");
export const Messages2 = icon(Iconsax.Messages2, "Messages2");
export const Ticket = icon(Iconsax.Ticket, "Ticket");
export const Profile2User = icon(Iconsax.Profile2User, "Profile2User");
export const Activity = icon(Iconsax.Activity, "Activity");
export const User = icon(Iconsax.User, "User");
export const Headphone = icon(Iconsax.Headphone, "Headphone");
export const Chart2 = icon(Iconsax.Chart2, "Chart2");
export const Brodcast = icon(Iconsax.Brodcast, "Brodcast");
export const Cpu = icon(Iconsax.Cpu, "Cpu");
export const VolumeHigh = icon(Iconsax.VolumeHigh, "VolumeHigh");
export const Card = icon(Iconsax.Card, "Card");
export const Setting4 = icon(Iconsax.Setting4, "Setting4");
export const Buildings2 = icon(Iconsax.Buildings2, "Buildings2");
export const SearchNormal1 = icon(Iconsax.SearchNormal1, "SearchNormal1");
export const SearchZoomOut1 = icon(Iconsax.SearchZoomOut1, "SearchZoomOut1");
export const MessageQuestion = icon(Iconsax.MessageQuestion, "MessageQuestion");
export const Notification = icon(Iconsax.Notification, "Notification");
export const Translate = icon(Iconsax.Translate, "Translate");
export const Moon = icon(Iconsax.Moon, "Moon");
export const Sun1 = icon(Iconsax.Sun1, "Sun1");

// Arrows + generic actions
export const ArrowDown2 = icon(Iconsax.ArrowDown2, "ArrowDown2");
export const ArrowUp2 = icon(Iconsax.ArrowUp2, "ArrowUp2");
export const ArrowRight2 = icon(Iconsax.ArrowRight2, "ArrowRight2");
export const Add = icon(Iconsax.Add, "Add");
export const More = icon(Iconsax.More, "More");
export const CloseCircle = icon(Iconsax.CloseCircle, "CloseCircle");
export const TickCircle = icon(Iconsax.TickCircle, "TickCircle");
export const Record = icon(Iconsax.Record, "Record");
export const Refresh2 = icon(Iconsax.Refresh2, "Refresh2");
export const Paperclip2 = icon(Iconsax.Paperclip2, "Paperclip2");

// Channels + communication
export const Call = icon(Iconsax.Call, "Call");
export const CallReceived = icon(Iconsax.CallReceived, "CallReceived");
export const Whatsapp = icon(Iconsax.Whatsapp, "Whatsapp");
export const Instagram = icon(Iconsax.Instagram, "Instagram");
export const Messenger = icon(Iconsax.Messenger, "Messenger");
export const MagicStar = icon(Iconsax.MagicStar, "MagicStar");
export const Sms = icon(Iconsax.Sms, "Sms");

// Contact details
export const Location = icon(Iconsax.Location, "Location");
export const Calendar = icon(Iconsax.Calendar, "Calendar");
export const UserAdd = icon(Iconsax.UserAdd, "UserAdd");
export const ShieldTick = icon(Iconsax.ShieldTick, "ShieldTick");
export const Text = icon(Iconsax.Text, "Text");
export const DollarCircle = icon(Iconsax.DollarCircle, "DollarCircle");
