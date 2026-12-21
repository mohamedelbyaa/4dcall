"use client";

const KEYS: [string, string][] = [
  ["1", ""],
  ["2", "ABC"],
  ["3", "DEF"],
  ["4", "GHI"],
  ["5", "JKL"],
  ["6", "MNO"],
  ["7", "PQRS"],
  ["8", "TUV"],
  ["9", "WXYZ"],
  ["*", ""],
  ["0", "+"],
  ["#", ""],
];

/**
 * 3 × 4 dial pad (Figma "New call · Keypad" 2382:8522). Long-press 0 types "+".
 * Always laid out left-to-right, also in Arabic, like a phone.
 */
export function KeypadGrid({ onPress }: { onPress: (key: string) => void }) {
  return (
    <div dir="ltr" className="grid w-full grid-cols-3 gap-2">
      {KEYS.map(([key, letters]) => (
        <button
          key={key}
          type="button"
          onClick={() => onPress(key)}
          onContextMenu={(e) => {
            if (key !== "0") return;
            e.preventDefault();
            onPress("+");
          }}
          className="flex h-[52px] flex-col items-center justify-center rounded-[10px] bg-page text-text-strong transition-colors outline-none hover:bg-surface-muted focus-visible:ring-2 focus-visible:ring-ring/50 active:bg-line"
        >
          <span className="font-heading text-h8 leading-none font-medium">{key}</span>
          {letters && (
            <span className="pt-0.5 text-[10px] leading-none text-text-muted">{letters}</span>
          )}
        </button>
      ))}
    </div>
  );
}
