<template>
  <div class="node-wrap">
    <div class="node-card node-card-action">
      {{ nodeConfig.nodeName }}
      <button
        class="node-delete"
        type="button"
        aria-label="删除节点"
        @click="deleteNode"
      >
        X
      </button>
    </div>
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
  "update:nodeConfig": [nodeConfig: INodeConfig | null];
}>();

const updateChildNode = (childNode: INodeConfig | null) => {
  const data = {
    ...props.nodeConfig,
    childNode,
  };
  emits("update:nodeConfig", data);
};

const deleteNode = () => {
  emits("update:nodeConfig", props.nodeConfig.childNode ?? null);
};
</script>

<style scoped></style>
