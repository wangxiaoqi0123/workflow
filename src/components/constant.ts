export const NodeType = {
  START: "start",
  ACTION: "action",
  CONDITION: "condition",
  ROUTE: "route",
} as const;

export const addNodeList = [
  {
    label: "节点",
    value: NodeType.ACTION,
  },
  {
    label: "条件",
    value: NodeType.CONDITION,
  },
];
