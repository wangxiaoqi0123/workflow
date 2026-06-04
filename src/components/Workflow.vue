<template>
  <div class="flow-design-content">
    <section class="flow-design">
      <div class="zoom">
        <button
          class="zoom-out"
          type="button"
          :disabled="isMinZoom"
          aria-label="缩小"
          @click="zoomSize('-')"
        ></button>
        <span>{{ nowVal }}%</span>
        <button
          class="zoom-in"
          type="button"
          :disabled="isMaxZoom"
          aria-label="放大"
          @click="zoomSize('+')"
        ></button>
      </div>
      <button class="debug-node-config" type="button" @click="printNodeConfig">
        打印数据
      </button>
      <div class="box-scale" :style="scaleStyle">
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
import { computed, ref, toRaw } from "vue";
import WorkflowNode from "./WorkflowNode/Index.vue";
import type { INodeConfig } from "../types/workflow";

const MIN_ZOOM = 50;
const MAX_ZOOM = 300;
const ZOOM_STEP = 10;

interface IProps {
  nodeConfig: INodeConfig;
}
const props = defineProps<IProps>();

const emits = defineEmits<{
  "update:nodeConfig": [nodeConfig: INodeConfig];
}>();

const nowVal = ref(100);
const isMinZoom = computed(() => nowVal.value <= MIN_ZOOM);
const isMaxZoom = computed(() => nowVal.value >= MAX_ZOOM);
const scaleStyle = computed(() => ({
  transform: `scale(${nowVal.value / 100})`,
}));

const updateNodeConfig = (data: INodeConfig) => {
  emits("update:nodeConfig", data);
};

const printNodeConfig = () => {
  const nodeConfigSnapshot = JSON.parse(JSON.stringify(toRaw(props.nodeConfig)));

  console.log("nodeConfig:", nodeConfigSnapshot);
};

const zoomSize = (type: "+" | "-") => {
  const nextValue =
    type === "+" ? nowVal.value + ZOOM_STEP : nowVal.value - ZOOM_STEP;

  nowVal.value = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, nextValue));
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
  overflow: hidden;
}

.flow-design {
  width: 100%;
  background-color: #f5f5f7;
  overflow: auto;
  scrollbar-gutter: stable both-edges;
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  top: 0;
}

.zoom {
  display: flex;
  position: fixed;
  align-items: center;
  justify-content: space-between;
  height: 40px;
  width: 125px;
  top: 16px;
  right: 40px;
  z-index: 10;
  padding: 0 6px;
  border: 1px solid #e7e9ee;
  border-radius: 6px;
  background: rgba(255, 255, 255, 0.92);
  box-shadow: 0 8px 24px rgba(31, 35, 41, 0.08);
  color: #4e5969;
  font-size: 13px;
}

.zoom .zoom-in,
.zoom .zoom-out {
  position: relative;
  width: 28px;
  height: 28px;
  background: #fff;
  border: none;
  border-radius: 4px;
  color: #4e5969;
  cursor: pointer;
  transition:
    background-color 0.2s ease,
    color 0.2s ease,
    opacity 0.2s ease;
}

.zoom .zoom-in::before,
.zoom .zoom-out::before,
.zoom .zoom-in::after {
  content: "";
  position: absolute;
  inset: 0;
  margin: auto;
  width: 12px;
  height: 2px;
  border-radius: 1px;
  background: currentColor;
}

.zoom .zoom-in::after {
  transform: rotate(90deg);
}

.zoom .zoom-in:hover:not(:disabled),
.zoom .zoom-out:hover:not(:disabled) {
  background: #eef5ff;
  color: #1677ff;
}

.zoom .zoom-in:disabled,
.zoom .zoom-out:disabled {
  cursor: not-allowed;
  opacity: 0.5;
}

.debug-node-config {
  position: fixed;
  top: 64px;
  right: 40px;
  z-index: 10;
  height: 32px;
  padding: 0 12px;
  border: 1px solid #d6e4ff;
  border-radius: 6px;
  color: #1677ff;
  background: rgba(255, 255, 255, 0.94);
  box-shadow: 0 8px 24px rgba(31, 35, 41, 0.08);
  font-size: 13px;
  cursor: pointer;
  transition:
    border-color 0.2s ease,
    background-color 0.2s ease;
}

.debug-node-config:hover {
  border-color: #91caff;
  background: #f7fbff;
}

.flow-design .box-scale {
  display: inline-block;
  position: relative;
  width: 100%;
  min-height: 100%;
  padding: 54.5px 0;
  align-items: flex-start;
  justify-content: center;
  flex-wrap: wrap;
  min-width: min-content;
  background-color: #f5f5f7;
  transform-origin: 50% 0 0;
  transition: transform 0.18s ease;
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
