<template>
  <div class="add-node-btn-box">
    <div class="add-node-btn">
      <APopover :arrow="false" placement="bottomLeft">
        <button>+</button>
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
import type { INodeConfig, INodeType } from "../types/workflow";
import { addNodeList, NodeType } from "./constant";

interface IProps {
  childNode?: INodeConfig;
}

const props = defineProps<IProps>();
const emits = defineEmits(["update:childNode"]);

const onAdd = (type: INodeType) => {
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
.add-node-btn-box {
  width: 240px;
  display: inline-flex;
  flex-shrink: 0;
  position: relative;
}
.add-node-btn-box:before {
  content: "";
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: -1;
  margin: auto;
  width: 2px;
  height: 100%;
  background-color: #cacaca;
}
.add-node-btn {
  user-select: none;
  width: 240px;
  padding: 20px 0 32px;
  display: flex;
  flex-shrink: 0;
  flex-grow: 1;
  justify-content: center;
}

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
