import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

/** Full-width segmented switch of the softphone card (Recent / Contacts / Keypad, Warm / Cold). */
export function SegmentedTabs<T extends string>({
  value,
  onChange,
  options,
}: {
  value: T;
  onChange: (value: T) => void;
  options: { value: T; label: string }[];
}) {
  return (
    <Tabs value={value} onValueChange={(v) => onChange(v as T)} className="w-full">
      <TabsList className="h-10 w-full rounded-[10px] bg-page p-1">
        {options.map((o) => (
          <TabsTrigger
            key={o.value}
            value={o.value}
            className="rounded-lg text-xs data-[state=active]:bg-surface-muted"
          >
            {o.label}
          </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  );
}
