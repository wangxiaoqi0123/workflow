<template>
  <div class="add-node-btn-box">
    <div class="add-node-btn">
      <APopover
        v-model:open="isPopoverOpen"
        :arrow="false"
        placement="bottomLeft"
        trigger="click"
      >
        <button type="button" aria-label="添加节点">+</button>
        <template #content>
          <div class="popover-menu">
            <div
              v-for="item in addNodeList"
              class="menu-item"
              :key="item.value"
              @click="onAdd(item.value)"
            >
              {{ item.label }}
            </div>
          </div>
        </template>
      </APopover>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from "vue";
import type { INodeConfig, INodeType } from "../types/workflow";
import { addNodeList, NodeType } from "./constant";

interface IProps {
  childNode?: INodeConfig | null;
}

const props = defineProps<IProps>();
const emits = defineEmits<{
  "update:childNode": [childNode: INodeConfig];
}>();

const isPopoverOpen = ref(false);

const onAdd = (type: INodeType) => {
  isPopoverOpen.value = false;

  switch (type) {
    case NodeType.ACTION:
      emits("update:childNode", {
        nodeName: "节点",
        type: NodeType.ACTION,
        childNode: props.childNode,
      });
      break;

    case NodeType.CONDITION:
      emits("update:childNode", {
        nodeName: "路由",
        type: NodeType.ROUTE,
        childNode: null,
        conditionNodes: [
          {
            nodeName: "条件1",
            type: NodeType.CONDITION,
            childNode: props.childNode,
          },
          {
            nodeName: "条件2",
            type: NodeType.CONDITION,
            childNode: null,
          },
        ],
      });
      break;
    default:
      break;
  }
};
</script>

<style scoped>
.popover-menu {
  display: flex;
  gap: 8px;
}

.menu-item {
  padding: 8px 12px;
  cursor: pointer;
  border-radius: 4px;
  transition: background-color 0.2s;
  white-space: nowrap;
}

.menu-item:hover {
  background-color: #f5f7fa;
}
</style>
