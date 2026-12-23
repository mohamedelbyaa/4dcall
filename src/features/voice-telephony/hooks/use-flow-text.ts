"use client";

import { useTranslations } from "next-intl";
import { formatPhone, parsePhone } from "@/lib/phone";
import { nodeDefs, type FieldDef } from "../lib/flow-nodes";
import { fieldsOf, type FlowNode, type FlowRefs, type Issue } from "../lib/flows";

// Message keys come from the step catalogue (flow-nodes.ts). A test renders every one of them.
type AnyKey = Parameters<ReturnType<typeof useTranslations<"Flows">>>[0];

/** The words of a flow: names of steps, exits, settings and problems. */
export function useFlowText(refs: FlowRefs) {
  const t = useTranslations("Flows");
  const word = (key: string, values?: Record<string, string | number>) =>
    t(key as AnyKey, values as never);

  const nodeName = (node: FlowNode) => node.name.trim() || word(`types.${node.type}`);
  const fieldName = (key: string) => word(`fields.${key}`);

  const optionName = (field: FieldDef, value: string) =>
    field.unit ? word(`units.${field.unit}`, { count: Number(value) }) : word(`options.${value}`);

  const exitName = (node: FlowNode, exit: string) => {
    if (!exit.startsWith("key:")) return word(`exits.${exit}`);
    const key = exit.slice("key:".length);
    const label = node.keys?.find((k) => k.key === key)?.label ?? "";
    return word("exits.key", { key, label }).trim();
  };

  /** Several exits in one line. Key names are typed by the team, so each keeps its own direction. */
  const exitNames = (node: FlowNode, exits: string[]) =>
    exits
      .map((exit) => {
        const name = exitName(node, exit);
        return exit.startsWith("key:") ? `\u2068${name}\u2069` : name;
      })
      .join(t("separator"));

  const valueName = (field: FieldDef, value: string) => {
    if (!value) return "";
    if (field.kind === "ref")
      return refs[field.ref ?? "audio"].find((r) => r.id === value)?.name ?? "";
    if (field.kind === "select") return optionName(field, value);
    if (field.kind === "phone") {
      const phone = parsePhone(value);
      return "e164" in phone ? formatPhone(phone.e164) : value;
    }
    return value;
  };

  /** The line under a step's name on its card, in parts: each may be in another script. */
  const summary = (node: FlowNode): string[] => {
    if (node.type === "ivr")
      return (node.keys ?? []).filter((k) => k.label).map((k) => `${k.key} ${k.label}`);
    const fields = fieldsOf(node);
    const shown = nodeDefs[node.type].summary.flatMap(
      (key) => fields.find((f) => f.key === key) ?? [],
    );
    // An advanced setting alone doesn't say what the step does: "2 minutes" is no voicemail.
    const unfinished = shown.some((f) => !node.settings[f.key]);
    return shown
      .filter((f) => !(unfinished && f.advanced))
      .map((f) => valueName(f, node.settings[f.key] ?? ""))
      .filter(Boolean);
  };

  const issueText = (issue: Issue, node: FlowNode) => {
    if ("field" in issue) return word(`issues.${issue.kind}`, { field: fieldName(issue.field) });
    if ("exits" in issue)
      return word(`issues.${issue.kind}`, {
        count: issue.exits.length,
        exits: exitNames(node, issue.exits),
      });
    return word(`issues.${issue.kind}`);
  };

  return { t, word, nodeName, fieldName, optionName, exitName, exitNames, summary, issueText };
}

export type FlowText = ReturnType<typeof useFlowText>;
