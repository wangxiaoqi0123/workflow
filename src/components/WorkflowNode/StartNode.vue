<template>
  <div class="node-wrap">
    <div class="node-card node-card-start">{{ nodeConfig.nodeName }}</div>
    <AddNode
      :childNode="nodeConfig.childNode"
      @update:child-node="updateChildNode"
    />
  </div>
</template>

<script setup lang="ts">
import type { INodeConfig } from "../../types/workflow";
import AddNode from "../AddNode.vue";

interface IProps {
  nodeConfig: INodeConfig;
}
const props = defineProps<IProps>();
const emits = defineEmits<{
  "update:nodeConfig": [nodeConfig: INodeConfig];
}>();

const updateChildNode = (childNode: INodeConfig | null) => {
  const data = {
    ...props.nodeConfig,
    childNode,
  };
  emits("update:nodeConfig", data);
};
</script>

<style scoped></style>
