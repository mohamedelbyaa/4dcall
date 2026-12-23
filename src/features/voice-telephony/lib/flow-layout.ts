import { nodeDefs } from "./flow-nodes";
import { exitGroups, type ExitGroup, type FlowNode } from "./flows";

export const CARD = { width: 248, height: 62 };
const COLUMN_GAP = 24;
/** Space under a card, for the + of each exit, and its name when there are several. */
const GAP = { plain: 56, named: 104 };
/** Room for a line that leads nowhere yet, or to a step drawn elsewhere. */
const STUB = { width: 160 };

/** Are the exits of this step written on their lines? */
export const namesExits = (node: FlowNode) =>
  Boolean(nodeDefs[node.type].branches) || exitGroups(node).length > 1;

interface Placed {
  /** Middle of the item. */
  x: number;
  /** Top of the item. */
  y: number;
}
export interface PlacedCard extends Placed {
  node: FlowNode;
}
/** A line that ends without a card of its own: open, or a jump to another card. */
export type PlacedStub = Placed & ExitGroup;
export type PlacedLink = ExitGroup & { to: string };

type Branch = { width: number } & ({ node: FlowNode; children: Branch[] } | { stub: ExitGroup });

/**
 * Draws the flow as a tree, top to bottom. A step reached from several places has one card, under
 * the first step that leads to it; the others show a "Jumps to" stub. Steps nothing leads to stand
 * beside the tree.
 */
export function layoutFlow(nodes: FlowNode[]) {
  const byId = new Map(nodes.map((n) => [n.id, n]));
  const parent = new Map<string, string>();

  // Level by level, so a shared step sits as high as it can.
  const claim = (root: FlowNode) => {
    parent.set(root.id, "");
    const queue = [root];
    for (let node = queue.shift(); node; node = queue.shift()) {
      for (const group of exitGroups(node)) {
        const to = byId.get(group.to ?? "");
        if (!to || parent.has(to.id)) continue;
        parent.set(to.id, node.id);
        queue.push(to);
      }
    }
  };
  const targets = new Set(nodes.flatMap((n) => Object.values(n.next)));
  const roots: FlowNode[] = [];
  const start = nodes.filter((n) => n.type === "start");
  for (const node of [...start, ...nodes.filter((n) => !targets.has(n.id)), ...nodes]) {
    if (parent.has(node.id)) continue;
    roots.push(node);
    claim(node);
  }

  const build = (node: FlowNode): Branch => {
    const children = exitGroups(node).map((group): Branch => {
      const child = group.to && parent.get(group.to) === node.id ? byId.get(group.to) : undefined;
      return child ? build(child) : { width: STUB.width, stub: group };
    });
    const below = children.reduce((sum, c) => sum + c.width + COLUMN_GAP, -COLUMN_GAP);
    return { node, children, width: Math.max(CARD.width, below) };
  };

  const cards: PlacedCard[] = [];
  const stubs: PlacedStub[] = [];
  const links: PlacedLink[] = [];
  const place = (branch: Branch, left: number, y: number) => {
    const x = left + branch.width / 2;
    if ("stub" in branch) {
      stubs.push({ ...branch.stub, x, y });
      return;
    }
    cards.push({ node: branch.node, x, y });
    const below = branch.children.reduce((sum, c) => sum + c.width + COLUMN_GAP, -COLUMN_GAP);
    let at = x - below / 2;
    const groups = exitGroups(branch.node);
    const next = y + CARD.height + (namesExits(branch.node) ? GAP.named : GAP.plain);
    branch.children.forEach((child, i) => {
      place(child, at, next);
      at += child.width + COLUMN_GAP;
      if ("node" in child) links.push({ ...groups[i], to: child.node.id });
    });
  };
  let left = 0;
  for (const root of roots) {
    const branch = build(root);
    place(branch, left, 0);
    left += branch.width + COLUMN_GAP * 3;
  }
  return { cards, stubs, links };
}
