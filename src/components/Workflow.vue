<template>
  <div class="flow-design-content">
    <section class="flow-design">
      <div class="zoom">
        <div
          class="zoom-out"
          :class="nowVal == 50 && 'disabled'"
          @click="zoomSize('-')"
        />
        <span>{{ nowVal }}%</span>
        <div
          class="zoom-in"
          :class="nowVal == 300 && 'disabled'"
          @click="zoomSize('+')"
        />
      </div>
      <div class="box-scale" :style="`transform: scale(${nowVal / 100});`">
        <WorkflowNode
          :nodeConfig="nodeConfig"
          @update:nodeConfig="updateNodeConfig"
        />
        <div class="end-node">
          <div class="end-node-circle"></div>
          <div class="end-node-text">流程结束</div>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { ref } from "vue";
import WorkflowNode from "./WorkflowNode/Index.vue";
import type { INodeConfig } from "../types/workflow";
const nowVal = ref(100);
interface IProps {
  nodeConfig: INodeConfig;
}
defineProps<IProps>();

const emits = defineEmits(["update:nodeConfig"]);

const updateNodeConfig = (data) => {
  emits("update:nodeConfig", data);
};

const zoomSize = (type: "+" | "-") => {
  if (type === "-") {
    if (nowVal.value == 50) {
      return;
    }
    nowVal.value -= 10;
  } else {
    if (nowVal.value == 300) {
      return;
    }
    nowVal.value += 10;
  }
};
</script>

<style scoped>
.flow-design-content {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 1;
  overflow-x: hidden;
  overflow-y: auto;
  padding-bottom: 30px;
}

.flow-design {
  width: 100%;
  background-color: #f5f5f7;
  overflow: auto;
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  top: 0;
}

.zoom {
  display: flex;
  position: fixed;
  -webkit-box-align: center;
  -ms-flex-align: center;
  align-items: center;
  -webkit-box-pack: justify;
  -ms-flex-pack: justify;
  justify-content: space-between;
  height: 40px;
  width: 125px;
  right: 40px;
  z-index: 10;
}

.zoom .zoom-in,
.zoom .zoom-out {
  width: 30px;
  height: 30px;
  background: #fff;
  color: #c1c1cd;
  cursor: pointer;
  background-size: 100%;
  background-repeat: no-repeat;
}
.zoom .zoom-out {
  background-image: url(https://gw.alicdn.com/tfs/TB1s0qhBHGYBuNjy0FoXXciBFXa-90-90.png);
}
.zoom .zoom-out.disabled {
  opacity: 0.5;
}
.zoom .zoom-in {
  background-image: url(https://gw.alicdn.com/tfs/TB1UIgJBTtYBeNjy1XdXXXXyVXa-90-90.png);
}
.zoom .zoom-in.disabled {
  opacity: 0.5;
}

.flow-design .box-scale {
  transform: scale(1);
  display: inline-block;
  position: relative;
  width: 100%;
  padding: 54.5px 0;
  -webkit-box-align: start;
  -ms-flex-align: start;
  align-items: flex-start;
  -webkit-box-pack: center;
  -ms-flex-pack: center;
  justify-content: center;
  -ms-flex-wrap: wrap;
  flex-wrap: wrap;
  min-width: -webkit-min-content;
  min-width: -moz-min-content;
  min-width: min-content;
  background-color: #f5f5f7;
  transform-origin: 50% 0px 0px;
}

.flow-design .node-wrap {
  flex-direction: column;
  -webkit-box-pack: start;
  -ms-flex-pack: start;
  justify-content: flex-start;
  -webkit-box-align: center;
  -ms-flex-align: center;
  align-items: center;
  -ms-flex-wrap: wrap;
  flex-wrap: wrap;
  -webkit-box-flex: 1;
  -ms-flex-positive: 1;
  padding: 0 50px;
  position: relative;
}

.flow-design .end-node {
  border-radius: 50%;
  font-size: 14px;
  color: rgba(25, 31, 37, 0.4);
  text-align: left;
}

.flow-design .end-node .end-node-circle {
  width: 10px;
  height: 10px;
  margin: auto;
  border-radius: 50%;
  background: #dbdcdc;
}

.flow-design .end-node .end-node-text {
  margin-top: 5px;
  text-align: center;
}
</style>
