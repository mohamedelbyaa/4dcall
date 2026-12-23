import {
  CalendarTick,
  CallIncoming,
  CallOutgoing,
  CallSlash,
  Clock,
  Forward,
  Grid8,
  Hierarchy,
  MagicStar,
  MessageText,
  People,
  Profile2User,
  RecordCircle,
  Routing2,
  Star1,
  Tag2,
  User,
  UserEdit,
  UserSearch,
  VoiceSquare,
  VolumeLow1,
  type AppIcon,
} from "@/components/icons";
import { cn } from "@/lib/utils";
import type { LibraryType, NodeType } from "../../lib/flow-nodes";

const icons: Record<NodeType | LibraryType, AppIcon> = {
  start: CallIncoming,
  workingHours: Clock,
  ivr: Hierarchy,
  collect: Grid8,
  condition: Routing2,
  shift: CalendarTick,
  team: Profile2User,
  agent: User,
  queue: People,
  transfer: Forward,
  forward: CallOutgoing,
  audio: VolumeLow1,
  voicemail: VoiceSquare,
  recording: RecordCircle,
  end: CallSlash,
  lookup: UserSearch,
  update: UserEdit,
  message: MessageText,
  survey: Star1,
  aiAgent: MagicStar,
  classify: Tag2,
};

const tones = {
  start: "bg-positive-bg text-positive",
  logic: "bg-warning-bg text-warning",
  voice: "bg-call-info/10 text-call-link",
  ai: "bg-ai/10 text-ai",
  plain: "bg-surface-muted text-text-muted dark:bg-field",
};

/** The colour says what a step does: decides, speaks to the caller, uses AI, or moves the call on. */
const toneOf: Partial<Record<NodeType | LibraryType, keyof typeof tones>> = {
  start: "start",
  workingHours: "logic",
  ivr: "logic",
  collect: "logic",
  condition: "logic",
  shift: "logic",
  audio: "voice",
  voicemail: "voice",
  recording: "voice",
  message: "voice",
  survey: "voice",
  aiAgent: "ai",
  classify: "ai",
};

export function NodeIcon({ type }: { type: NodeType | LibraryType }) {
  const Icon = icons[type];
  return <Icon className="size-5 shrink-0" />;
}

/** Icon of a step on its coloured tile. */
export function NodeTile({ type }: { type: NodeType | LibraryType }) {
  const Icon = icons[type];
  return (
    <span
      className={cn(
        "flex size-9 shrink-0 items-center justify-center rounded-xl",
        tones[toneOf[type] ?? "plain"],
      )}
    >
      <Icon className="size-[18px]" />
    </span>
  );
}
