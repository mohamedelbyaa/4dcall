import { useTranslations } from "next-intl";
import { SplitBar, type ChartColor } from "@/components/shared/charts";
import { useUnits } from "@/hooks/use-units";
import { timeUses, type TimeUse, type Today } from "../../lib/types";

const color: Record<TimeUse, ChartColor> = {
  available: 1,
  calls: 2,
  chats: 3,
  break: "context",
  wrapUp: 4,
};

/** Where today's shift went so far. */
export function TimeUseBar({ time }: { time: Today["time"] }) {
  const t = useTranslations("Agents.timeUses");
  const units = useUnits();
  return (
    <SplitBar
      parts={timeUses.map((key) => ({
        key,
        label: t(key),
        value: time[key],
        display: units.minutes(time[key]),
        color: color[key],
      }))}
    />
  );
}
