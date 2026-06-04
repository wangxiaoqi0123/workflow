import { NodeType } from "../components/constant";

export type INodeType = (typeof NodeType)[keyof typeof NodeType];

export interface INodeConfig {
  nodeName: string;
  type: INodeType;
  conditionNodes?: INodeConfig[];
  childNode?: INodeConfig | null;
}
