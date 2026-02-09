<script setup lang="ts">
import { ref } from "vue";
import Workflow from "./components/Workflow.vue";
import type { INodeConfig } from "./types/workflow";
import { NodeType } from "./components/constant";
const nodeConfig = ref<INodeConfig>({
  nodeName: "开始",
  type: NodeType.START,
  conditionNodes: [],
});
</script>

<template>
  <Workflow v-model:nodeConfig="nodeConfig" />
</template>

<style scoped></style>
