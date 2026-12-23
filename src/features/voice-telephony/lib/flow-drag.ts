import { isReady, nodeGroups, type NodeType } from "./flow-nodes";

/** What is being dragged onto a + of the canvas. */
export type Dragged =
  { kind: "add"; type: Exclude<NodeType, "start"> } | { kind: "move"; id: string };

const MIME = "application/x-4dcall-step";

export function setDragged(data: DataTransfer, dragged: Dragged) {
  data.setData(MIME, dragged.kind === "add" ? `add:${dragged.type}` : `move:${dragged.id}`);
  data.effectAllowed = "copyMove";
}

export const isStepDrag = (data: DataTransfer) => data.types.includes(MIME);

export function getDragged(data: DataTransfer): Dragged | null {
  const [kind, ...rest] = data.getData(MIME).split(":");
  const value = rest.join(":");
  if (kind === "move" && value) return { kind, id: value };
  const type = nodeGroups.flatMap((g) => [...g.types]).find((x) => x === value);
  return kind === "add" && type && isReady(type) ? { kind, type } : null;
}
