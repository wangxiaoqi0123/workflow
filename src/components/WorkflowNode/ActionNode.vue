<template>
  <div class="node-wrap">
    <div class="node-wrap-box">
      {{ nodeConfig.nodeName }}
      <button @click="deleteChildNode(nodeConfig.childNode)">X</button>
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
const emits = defineEmits(["update:nodeConfig"]);

const updateChildNode = (childNode) => {
  const data = {
    ...props.nodeConfig,
    childNode,
  };
  emits("update:nodeConfig", data);
};

const deleteChildNode = (nodeConfig) => {
  emits("update:nodeConfig", nodeConfig);
};
</script>

<style scoped>
.node-wrap {
  display: inline-flex;
  width: 100%;

  flex-direction: column;
  justify-content: flex-start;
  align-items: center;
  flex-wrap: wrap;
  padding: 0 50px;
  position: relative;
}

.node-wrap .node-wrap-box {
  display: inline-flex;
  flex-direction: column;
  position: relative;
  width: 220px;
  min-height: 72px;
  -ms-flex-negative: 0;
  flex-shrink: 0;
  background: #fff;
  border-radius: 4px;
  cursor: pointer;
  border: 1px solid #000;
}
</style>
