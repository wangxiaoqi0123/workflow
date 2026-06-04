<template>
  <component
    :is="componentMap[nodeConfig.type]"
    :nodeConfig="nodeConfig"
    @update:nodeConfig="updateNodeConfig"
  />
  <WorkflowNode
    v-if="nodeConfig.childNode"
    :nodeConfig="nodeConfig.childNode"
    @update:nodeConfig="updateChildNode"
  />
</template>

<script setup lang="ts">
import { defineAsyncComponent } from "vue";
import type { INodeConfig } from "../../types/workflow";
import { NodeType } from "../constant";

defineOptions({ name: "WorkflowNode" });

const StartNode = defineAsyncComponent(() => import("./StartNode.vue"));
const ActionNode = defineAsyncComponent(() => import("./ActionNode.vue"));
const RouteNode = defineAsyncComponent(() => import("./RouteNode.vue"));

interface IProps {
  nodeConfig: INodeConfig;
}
const props = defineProps<IProps>();
const emits = defineEmits<{
  "update:nodeConfig": [nodeConfig: INodeConfig | null];
}>();

const componentMap = {
  [NodeType.START]: StartNode,
  [NodeType.ACTION]: ActionNode,
  [NodeType.ROUTE]: RouteNode,
} as const;

const updateChildNode = (childNode: INodeConfig | null) => {
  const data = {
    ...props.nodeConfig,
    childNode,
  };
  emits("update:nodeConfig", data);
};

const updateNodeConfig = (data: INodeConfig | null) => {
  emits("update:nodeConfig", data);
};
</script>

<style scoped></style>
