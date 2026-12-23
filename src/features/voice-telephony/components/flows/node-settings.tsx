"use client";

import { useId, useState, type ReactNode } from "react";
import { Add, ArrowDown2, Trash } from "@/components/icons";
import { FormField, TextareaField } from "@/components/shared/form-field";
import { SelectField } from "@/components/shared/select-field";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { useDirection } from "@/components/ui/direction";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import type { FlowText } from "../../hooks/use-flow-text";
import { fits, phaseAfter, type FieldDef, type Phase } from "../../lib/flow-nodes";
import {
  exitsOf,
  fieldsOf,
  ivrKeys,
  keyExit,
  type FlowNode,
  type FlowRefs,
  type IvrKey,
} from "../../lib/flows";

/** Radix Select can't hold an empty value, so "goes nowhere" needs a name. */
const NOWHERE = "nowhere";

/** New keys, the exit renamed with them, and the key whose name is being typed. */
export type OnKeys = (
  keys: IvrKey[],
  change?: { renamed?: { from: string; to: string }; typing?: string },
) => void;

interface FieldsProps {
  node: FlowNode;
  text: FlowText;
  refs: FlowRefs;
  onChange: (key: string, value: string) => void;
}

/** The settings of one step that matter most, from the step catalogue. */
export function NodeFields(props: FieldsProps) {
  return <Fields {...props} fields={fieldsOf(props.node).filter((f) => !f.advanced)} />;
}

/** The other settings, closed at first: they already have a value that suits most flows. */
export function AdvancedFields(props: FieldsProps) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const fields = fieldsOf(props.node).filter((f) => f.advanced);
  if (fields.length === 0) return null;
  return (
    <div className="flex flex-col gap-3 rounded-xl border border-line p-3">
      <Toggle open={open} controls={id} onClick={() => setOpen(!open)}>
        <span className="flex-1">{props.text.t("panel.advanced")}</span>
      </Toggle>
      <div id={id} hidden={!open}>
        {open && <Fields {...props} fields={fields} />}
      </div>
    </div>
  );
}

/** A row that opens what is under it. */
function Toggle({
  open,
  controls,
  label,
  onClick,
  children,
}: {
  open: boolean;
  controls: string;
  label?: string;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-expanded={open}
      aria-controls={controls}
      aria-label={label}
      onClick={onClick}
      className="flex w-full min-w-0 items-center gap-2 rounded-md text-start text-body-xxs outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
    >
      {children}
      <ArrowDown2 className={cn("size-3.5 shrink-0 text-text-muted", open && "rotate-180")} />
    </button>
  );
}

function Fields({ node, text, refs, onChange, fields }: FieldsProps & { fields: FieldDef[] }) {
  const { t, fieldName, optionName } = text;
  const field = (f: FieldDef) => {
    const value = node.settings[f.key] ?? "";
    const label = fieldName(f.key);
    const set = (v: string) => onChange(f.key, v);
    switch (f.kind) {
      case "toggle":
        return (
          <label className="flex items-center gap-2.5 text-body-xxs">
            <Checkbox checked={value === "on"} onCheckedChange={(on) => set(on ? "on" : "off")} />
            {label}
          </label>
        );
      case "textarea":
        return (
          <TextareaField
            label={label}
            value={value}
            maxLength={500}
            dir="auto"
            onChange={(e) => set(e.target.value)}
          />
        );
      case "text":
      case "phone":
        return (
          <FormField
            label={label}
            value={value}
            maxLength={60}
            ltr={f.ltr || f.kind === "phone"}
            type={f.kind === "phone" ? "tel" : "text"}
            onChange={(e) => set(e.target.value)}
          />
        );
      default: {
        const options =
          f.kind === "ref"
            ? refs[f.ref ?? "audio"].map((r) => ({ value: r.id, label: r.name }))
            : (f.options ?? []).map((v) => ({ value: v, label: optionName(f, v) }));
        return (
          <SelectField
            label={label}
            value={value}
            placeholder={t("panel.pick")}
            options={options}
            onChange={set}
          />
        );
      }
    }
  };
  return (
    <div className="grid grid-cols-2 gap-3">
      {fields.map((f) => (
        <div key={f.key} className={cn("min-w-0", !f.half && "col-span-2")}>
          {field(f)}
        </div>
      ))}
    </div>
  );
}

/** Where each exit goes. An IVR menu's keys are edited here too. */
export function NodeExits({
  node,
  nodes,
  phase,
  text,
  onConnect,
  onKeys,
}: {
  node: FlowNode;
  nodes: FlowNode[];
  phase: Phase;
  text: FlowText;
  onConnect: (exit: string, to: string | null) => void;
  onKeys: OnKeys;
}) {
  const { t, exitName, nodeName } = text;
  const dir = useDirection();
  const titleId = useId();
  // One key is open at a time. A key that goes nowhere yet starts open.
  const [openKey, setOpenKey] = useState(
    () => node.keys?.find((k) => !node.next[keyExit(k.key)])?.key ?? null,
  );
  const exits = exitsOf(node);
  if (exits.length === 0) return null;
  const keys = node.keys ?? [];
  const free = ivrKeys.filter((k) => !keys.some((x) => x.key === k));

  const target = (exit: string) => {
    const after = phaseAfter(exit, phase);
    const to = nodes.find((n) => n.id === node.next[exit]);
    const options = nodes.filter(
      (n) => n.id !== node.id && (n.id === to?.id || fits(n.type, after)),
    );
    // A key has to lead somewhere (US-305), so it can only be left open, not set to hang up.
    const isKey = exit.startsWith("key:");
    const nowhere = t(after === "live" ? "panel.hangUp" : "panel.endHere");
    return (
      <Select
        value={to?.id ?? (isKey ? "" : NOWHERE)}
        onValueChange={(v) => onConnect(exit, v === NOWHERE ? null : v)}
      >
        <SelectTrigger
          aria-label={t("panel.exitTo", { exit: exitName(node, exit) })}
          className="w-full min-w-0 rounded-lg bg-page dark:bg-page"
        >
          <SelectValue placeholder={t("panel.pick")}>
            <bdi className="truncate">{to ? nodeName(to) : nowhere}</bdi>
          </SelectValue>
        </SelectTrigger>
        <SelectContent dir={dir} position="popper">
          {!isKey && <SelectItem value={NOWHERE}>{nowhere}</SelectItem>}
          {options.map((n) => (
            <SelectItem key={n.id} value={n.id}>
              <bdi>{nodeName(n)}</bdi>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    );
  };

  const isMenu = node.type === "ivr";
  return (
    <Section id={titleId} title={t(isMenu ? "panel.keys" : "panel.outputs")}>
      {keys.map(({ key, label }) => {
        const to = nodes.find((n) => n.id === node.next[keyExit(key)]);
        const open = key === openKey;
        const id = `${titleId}-${key}`;
        return (
          <div
            key={key}
            className="flex flex-col gap-2.5 rounded-xl border border-line bg-page p-3"
          >
            <Toggle
              open={open}
              controls={id}
              label={t("panel.editKey", { key })}
              onClick={() => setOpenKey(open ? null : key)}
            >
              <bdi className="font-semibold">{key}</bdi>
              <span className="min-w-0 flex-1 truncate">
                <bdi>{label}</bdi>
              </span>
              <bdi
                className={cn(
                  "max-w-[45%] truncate text-mini",
                  to ? "text-text-muted" : "text-negative",
                )}
              >
                {to ? nodeName(to) : t("panel.pick")}
              </bdi>
            </Toggle>
            <div id={id} hidden={!open} className="flex flex-col gap-2 [&[hidden]]:hidden">
              {open && (
                <>
                  <div className="grid grid-cols-[52px_minmax(0,1fr)_32px] items-center gap-2">
                    <Select
                      value={key}
                      onValueChange={(next) => {
                        setOpenKey(next as IvrKey["key"]);
                        onKeys(
                          keys.map((k) => (k.key === key ? { ...k, key: next } : k)),
                          { renamed: { from: keyExit(key), to: keyExit(next) } },
                        );
                      }}
                    >
                      <SelectTrigger
                        aria-label={t("panel.key")}
                        className="w-full gap-1 rounded-lg bg-surface-raised px-2.5 shadow-none"
                      >
                        <SelectValue>{key}</SelectValue>
                      </SelectTrigger>
                      <SelectContent dir={dir} position="popper">
                        {ivrKeys
                          .filter((k) => k === key || free.includes(k))
                          .map((k) => (
                            <SelectItem key={k} value={k}>
                              {k}
                            </SelectItem>
                          ))}
                      </SelectContent>
                    </Select>
                    <Input
                      aria-label={t("panel.keyLabel", { key })}
                      value={label}
                      maxLength={30}
                      placeholder={t("add.name")}
                      className="rounded-lg bg-surface-raised dark:bg-surface-raised"
                      onChange={(e) =>
                        onKeys(
                          keys.map((k) => (k.key === key ? { ...k, label: e.target.value } : k)),
                          { typing: key },
                        )
                      }
                    />
                    <Button
                      variant="quiet"
                      size="icon-sm"
                      aria-label={t("panel.removeKey", { key })}
                      onClick={() => onKeys(keys.filter((k) => k.key !== key))}
                    >
                      <Trash />
                    </Button>
                  </div>
                  {target(keyExit(key))}
                </>
              )}
            </div>
          </div>
        );
      })}
      {isMenu && free.length > 0 && (
        <Button
          variant="outline"
          size="sm"
          className="self-start rounded-lg"
          onClick={() => {
            setOpenKey(free[0]);
            onKeys([...keys, { key: free[0], label: "" }]);
          }}
        >
          <Add />
          {t("panel.addKey")}
        </Button>
      )}
      {exits
        .filter((e) => !e.startsWith("key:"))
        .map((exit) => (
          <div key={exit} className="flex flex-col gap-1.5">
            <span aria-hidden="true" className="text-body-xxs">
              {exitName(node, exit)}
            </span>
            {target(exit)}
          </div>
        ))}
    </Section>
  );
}

/** A titled block of the panel. */
export function Section({
  id,
  title,
  children,
}: {
  id: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <div role="group" aria-labelledby={id} className="flex flex-col gap-2">
      <h3 id={id} className="font-sans text-mini font-semibold">
        {title}
      </h3>
      {children}
    </div>
  );
}
