import type { FlowNode } from "../data/guides/types";

export function initialFlowSelection(nodes: FlowNode[]): string | null {
  return nodes[0]?.id ?? null;
}

export function flowNodeById(
  nodes: FlowNode[],
  id: string | null | undefined,
): FlowNode | undefined {
  if (!id) return undefined;
  return nodes.find((node) => node.id === id);
}

export function selectFlowNode(
  nodes: FlowNode[],
  id: string,
): FlowNode | undefined {
  return flowNodeById(nodes, id) ?? flowNodeById(nodes, initialFlowSelection(nodes));
}

export function flowNodeIndex(nodes: FlowNode[], id: string): number {
  return nodes.findIndex((node) => node.id === id);
}
