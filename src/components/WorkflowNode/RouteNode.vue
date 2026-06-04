<template>
  <div class="branch-wrap">
    <div class="branch-box-wrap">
      <div class="branch-box">
        <button class="add-branch" @click="addTerm">添加条件</button>
        <div
          class="col-box"
          v-for="(item, index) in conditionNodes"
          :key="index"
        >
          <div class="condition-node">
            <div class="condition-node-box">
              <div class="node-card condition-card">
                {{ item.nodeName }}
                <div class="title-wrapper">
                  <button
                    class="node-delete"
                    type="button"
                    aria-label="删除条件"
                    @click="delTerm(index)"
                  >
                    X
                  </button>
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
          <template v-if="index == conditionNodes.length - 1">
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
import { computed } from "vue";
import type { INodeConfig } from "../../types/workflow";
import { NodeType } from "../constant";
import AddNode from "../AddNode.vue";
import WorkflowNode from "./Index.vue";
interface IProps {
  nodeConfig: INodeConfig;
}
const props = defineProps<IProps>();
const emits = defineEmits<{
  "update:nodeConfig": [nodeConfig: INodeConfig | null];
}>();

// 路由节点理论上一定有 conditionNodes，这里兜底空数组，避免异常数据导致模板报错。
const conditionNodes = computed(() => props.nodeConfig.conditionNodes ?? []);

const addTerm = () => {
  // 不直接 push props.nodeConfig.conditionNodes，保持父组件数据由 emit 单向更新。
  const nextConditionNodes = [
    ...conditionNodes.value,
    {
      nodeName: `条件${conditionNodes.value.length + 1}`,
      type: NodeType.CONDITION,
      childNode: null,
    },
  ];

  emits("update:nodeConfig", {
    ...props.nodeConfig,
    conditionNodes: nextConditionNodes,
  });
};

// 将 appendNode 接到 nodeConfig 这条链路的最后一个 childNode 上。
// 删除路由并提升单个条件分支时，需要用它保留“路由后续节点”的执行顺序。
const appendTailNode = (
  nodeConfig: INodeConfig | null | undefined,
  appendNode: INodeConfig | null | undefined,
): INodeConfig | null => {
  // 当前分支没有节点时，直接把要追加的节点作为这条链路。
  if (!nodeConfig) {
    return appendNode ?? null;
  }

  // 找到链路尾部，把路由节点原本的 childNode 接到最后。
  if (!nodeConfig.childNode) {
    return {
      ...nodeConfig,
      childNode: appendNode ?? null,
    };
  }

  return {
    ...nodeConfig,
    childNode: appendTailNode(nodeConfig.childNode, appendNode),
  };
};

const delTerm = (index: number) => {
  // 先生成删除后的条件列表，避免 splice 直接修改 props。
  const nextConditionNodes = conditionNodes.value.filter(
    (_, itemIndex) => itemIndex !== index,
  );

  // 路由只剩一个条件时不再需要分支结构：
  // 将保留下来的条件分支提升为当前节点，并把路由后面的节点接到分支尾部。
  if (nextConditionNodes.length === 1) {
    const [lastConditionNode] = nextConditionNodes;
    const promotedNode = appendTailNode(
      lastConditionNode.childNode,
      props.nodeConfig.childNode,
    );

    emits("update:nodeConfig", promotedNode);
    return;
  }

  // 仍有多个条件时，保留路由节点，只更新它的条件集合。
  emits("update:nodeConfig", {
    ...props.nodeConfig,
    conditionNodes: nextConditionNodes,
  });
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

        .condition-card {
          justify-content: flex-start;
          align-items: flex-start;
          padding: 16px 44px 16px 18px;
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
