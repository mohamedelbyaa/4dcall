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
export const CallIncoming = icon(Iconsax.CallIncoming, "CallIncoming");
export const CallOutgoing = icon(Iconsax.CallOutgoing, "CallOutgoing");
export const CallRemove = icon(Iconsax.CallRemove, "CallRemove");
export const VoiceSquare = icon(Iconsax.VoiceSquare, "VoiceSquare");

// Softphone controls
export const Microphone2 = icon(Iconsax.Microphone2, "Microphone2");
export const MicrophoneSlash1 = icon(Iconsax.MicrophoneSlash1, "MicrophoneSlash1");
export const Pause = icon(Iconsax.Pause, "Pause");
export const Play = icon(Iconsax.Play, "Play");
export const Grid2 = icon(Iconsax.Grid2, "Grid2");
export const ArrowSwapHorizontal = icon(Iconsax.ArrowSwapHorizontal, "ArrowSwapHorizontal");
export const DocumentText = icon(Iconsax.DocumentText, "DocumentText");
export const Warning2 = icon(Iconsax.Warning2, "Warning2");
export const WifiSquare = icon(Iconsax.WifiSquare, "WifiSquare");
export const ArrowLeft2 = icon(Iconsax.ArrowLeft2, "ArrowLeft2");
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

// Internal notes + internal chat (Chat center, Flow 05)
export const EyeSlash = icon(Iconsax.EyeSlash, "EyeSlash");
export const Send2 = icon(Iconsax.Send2, "Send2");
export const ArrowLeft = icon(Iconsax.ArrowLeft, "ArrowLeft");
export const Back = icon(Iconsax.Back, "Back");
export const Stickynote = icon(Iconsax.Stickynote, "Stickynote");
export const MessageText = icon(Iconsax.MessageText, "MessageText");
export const Note1 = icon(Iconsax.Note1, "Note1");
export const EmojiHappy = icon(Iconsax.EmojiHappy, "EmojiHappy");
export const Menu = icon(Iconsax.Menu, "Menu");

// Home (2.1 Admin home)
export const Message = icon(Iconsax.Message, "Message");
export const Shield = icon(Iconsax.Shield, "Shield");
export const CloudCross = icon(Iconsax.CloudCross, "CloudCross");

// Channels (11.1)
export const Electricity = icon(Iconsax.Electricity, "Electricity");

// Contacts (7.x)
export const Import = icon(Iconsax.Import, "Import");
export const ExportIcon = icon(Iconsax.Export, "Export");
export const ArrowUp = icon(Iconsax.ArrowUp, "ArrowUp");
export const Slash = icon(Iconsax.Slash, "Slash");

// Tickets (6.x)
export const Copy = icon(Iconsax.Copy, "Copy");
export const Kanban = icon(Iconsax.Kanban, "Kanban");
export const RowVertical = icon(Iconsax.RowVertical, "RowVertical");
// Call flows (AI automation)
export const Clock = icon(Iconsax.Clock, "Clock");
export const Lock = icon(Iconsax.Lock1, "Lock");
export const Hierarchy = icon(Iconsax.Hierarchy, "Hierarchy");
export const Grid8 = icon(Iconsax.Grid8, "Grid8");
export const Routing2 = icon(Iconsax.Routing2, "Routing2");
export const CalendarTick = icon(Iconsax.CalendarTick, "CalendarTick");
export const People = icon(Iconsax.People, "People");
export const Forward = icon(Iconsax.Forward, "Forward");
export const VolumeLow1 = icon(Iconsax.VolumeLow1, "VolumeLow1");
export const RecordCircle = icon(Iconsax.RecordCircle, "RecordCircle");
export const CallSlash = icon(Iconsax.CallSlash, "CallSlash");
export const UserSearch = icon(Iconsax.UserSearch, "UserSearch");
export const UserEdit = icon(Iconsax.UserEdit, "UserEdit");
export const Star1 = icon(Iconsax.Star1, "Star1");
export const Tag2 = icon(Iconsax.Tag2, "Tag2");
export const Trash = icon(Iconsax.Trash, "Trash");
export const Maximize4 = icon(Iconsax.Maximize4, "Maximize4");
export const Minus = icon(Iconsax.Minus, "Minus");

/** The Figma cloud with an arrow (627:45770); Iconsax has no such icon. */
export function CloudUpload({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 48.2315 48"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <path d="M20.0965 41.2174V29.2174M24.1158 33.2174L20.0965 29.2174L16.0772 33.2174" />
      <path d="M28.1351 39.9997C34.164 40.9997 38.6651 39.0196 40.6546 37.2196C47.2262 31.4996 43.7093 20.0196 35.0477 18.9396C31.9529 0.259643 4.8829 7.33964 11.2937 25.1196" />
      <path d="M14.6309 25.9403C13.5658 25.4003 12.3801 25.1203 11.1944 25.1403C1.82949 25.8003 1.84958 39.3603 11.1944 40.0203" />
      <path d="M31.7932 19.7799C32.8383 19.2599 33.9637 18.9799 35.1293 18.9599" />
    </svg>
  );
}
export const Flash = icon(Iconsax.Flash, "Flash");
export const MessageProgramming = icon(Iconsax.MessageProgramming, "MessageProgramming");

// Personal area: status menu, profile, notifications, help (2.x, 3.x)
export const LogoutCurve = icon(Iconsax.LogoutCurve, "LogoutCurve");
export const Mobile = icon(Iconsax.Mobile, "Mobile");
export const Monitor = icon(Iconsax.Monitor, "Monitor");
export const Like1 = icon(Iconsax.Like1, "Like1");
export const Dislike = icon(Iconsax.Dislike, "Dislike");
export const Book1 = icon(Iconsax.Book1, "Book1");
export const UserTag = icon(Iconsax.UserTag, "UserTag");
export const Timer1 = icon(Iconsax.Timer1, "Timer1");
export const Lamp = icon(Iconsax.Lamp, "Lamp");
export const ReceiptText = icon(Iconsax.ReceiptText, "ReceiptText");
export const Crown = icon(Iconsax.Crown, "Crown");
export const EmptyWallet = icon(Iconsax.EmptyWallet, "EmptyWallet");
