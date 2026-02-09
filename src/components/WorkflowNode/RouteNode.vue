<template>
  <div class="branch-wrap">
    <div class="branch-box-wrap">
      <div class="branch-box">
        <button class="add-branch" @click="addTerm">添加条件</button>
        <div
          class="col-box"
          v-for="(item, index) in nodeConfig.conditionNodes"
          :key="index"
        >
          <div class="condition-node">
            <div class="condition-node-box">
              <div class="auto-judge">
                {{ item.nodeName }}
                <div class="title-wrapper">
                  <button @click="delTerm(index)">X</button>
                </div>
              </div>
              <AddNode v-model:childNode="item.childNode" />
            </div>
          </div>
          <WorkflowNode
            v-if="item.childNode"
            v-model:nodeConfig="item.childNode"
          />
          <template v-if="index == 0">
            <div class="top-left-cover-line"></div>
            <div class="bottom-left-cover-line"></div>
          </template>
          <template v-if="index == nodeConfig.conditionNodes.length - 1">
            <div class="top-right-cover-line"></div>
            <div class="bottom-right-cover-line"></div>
          </template>
        </div>
      </div>
      <AddNode v-model:childNode="nodeConfig.childNode" />
    </div>
  </div>
</template>

<script setup lang="ts">
import type { INodeConfig } from "../../types/workflow";
import { NodeType } from "../constant";
import AddNode from "../AddNode.vue";
import WorkflowNode from "./Index.vue";
interface IProps {
  nodeConfig: INodeConfig;
}
const props = defineProps<IProps>();
const emits = defineEmits(["update:nodeConfig"]);

const addTerm = () => {
  const len = props.nodeConfig.conditionNodes.length + 1;
  props.nodeConfig.conditionNodes.push({
    nodeName: "条件" + len,
    type: NodeType.CONDITION,
    childNode: null,
  });
  emits("update:nodeConfig", props.nodeConfig);
};

const reData = (data, addData) => {
  if (!data.childNode) {
    data.childNode = addData;
  } else {
    reData(data.childNode, addData);
  }
};

const delTerm = (index) => {
  props.nodeConfig.conditionNodes.splice(index, 1);
  emits("update:nodeConfig", props.nodeConfig);
  if (props.nodeConfig.conditionNodes.length == 1) {
    // 调整【条件的最后一个节点】的【下一个节点】是 【当前的下一个节点】
    if (props.nodeConfig.childNode) {
      if (props.nodeConfig.conditionNodes[0].childNode) {
        reData(
          props.nodeConfig.conditionNodes[0].childNode,
          props.nodeConfig.childNode,
        );
      } else {
        props.nodeConfig.conditionNodes[0].childNode =
          props.nodeConfig.childNode;
      }
    }
    // 调整【当前节点】的【下一个节点】是【条件的第一个节点】
    emits("update:nodeConfig", props.nodeConfig.conditionNodes[0].childNode);
  }
};
</script>

<style scoped lang="less">
.branch-wrap {
  display: inline-flex;
  width: 100%;
}

.branch-wrap .branch-box-wrap {
  display: flex;
  flex-direction: column;
  flex-wrap: wrap;
  align-items: center;
  min-height: 270px;
  width: 100%;
  flex-shrink: 0;
}

.branch-box {
  display: flex;
  overflow: visible;
  min-height: 180px;
  height: auto;
  border-bottom: 2px solid #ccc;
  border-top: 2px solid #ccc;
  position: relative;
  margin-top: 15px;

  .add-branch {
    border: none;
    outline: none;
    user-select: none;
    justify-content: center;
    font-size: 12px;
    padding: 0 10px;
    height: 30px;
    line-height: 30px;
    border-radius: 15px;
    color: #3296fa;
    background: #fff;
    box-shadow: 0 2px 4px 0 rgba(0, 0, 0, 0.1);
    position: absolute;
    top: -16px;
    left: 50%;
    transform: translateX(-50%);
    transform-origin: center center;
    cursor: pointer;
    z-index: 1;
    display: inline-flex;
    align-items: center;
    transition: all 0.3s cubic-bezier(0.645, 0.045, 0.355, 1);
  }

  .col-box {
    display: inline-flex;
    flex-direction: column;
    align-items: center;
    position: relative;
    background: #f5f5f7;
    .condition-node {
      min-height: 220px;
      display: inline-flex;
      flex-direction: column;

      .condition-node-box {
        display: inline-flex;
        flex-direction: column;
        padding-top: 30px;
        padding-right: 50px;
        padding-left: 50px;
        justify-content: center;
        align-items: center;
        flex-grow: 1;
        position: relative;

        .auto-judge {
          position: relative;
          width: 220px;
          min-height: 72px;
          background: #fff;
          border-radius: 4px;
          padding: 14px 19px;
          cursor: pointer;
        }
      }
    }
  }
  .col-box::before {
    content: "";
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    z-index: 0;
    margin: auto;
    width: 2px;
    height: 100%;
    background-color: #cacaca;
  }
}

.top-left-cover-line {
  position: absolute;
  height: 8px;
  width: 50%;
  background-color: #f5f5f7;
  top: -4px;
  left: -1px;
}
.bottom-left-cover-line {
  position: absolute;
  height: 8px;
  width: 50%;
  background-color: #f5f5f7;
  bottom: -4px;
  left: -1px;
}
.top-right-cover-line {
  position: absolute;
  height: 8px;
  width: 50%;
  background-color: #f5f5f7;
  top: -4px;
  right: -1px;
}
.bottom-right-cover-line {
  position: absolute;
  height: 8px;
  width: 50%;
  background-color: #f5f5f7;
  bottom: -4px;
  right: -1px;
}
</style>
