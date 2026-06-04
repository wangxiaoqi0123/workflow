# NodeFlow Workflow

一个基于 Vue 3、TypeScript、Vite 实现的可视化流程编排组件。当前项目核心是 `Workflow` 组件：通过递归节点渲染、单向数据更新和分支节点布局，实现开始节点、普通节点、条件路由、流程结束等基础工作流能力。

```ts
export const NodeType = {
  START: "start",
  ACTION: "action",
  CONDITION: "condition",
  ROUTE: "route",
} as const;
```

节点数据结构定义在 [workflow.ts](/Users/aaa/Desktop/Xiou/workflow/src/types/workflow.ts)：

```ts
export interface INodeConfig {
  nodeName: string;
  type: INodeType;
  conditionNodes?: INodeConfig[];
  childNode?: INodeConfig | null;
}
```

字段含义：

- `nodeName`：节点展示名称。
- `type`：节点类型，决定使用哪个节点组件渲染。
- `childNode`：当前节点的下一个节点。普通链路通过这个字段串起来。
- `conditionNodes`：路由节点的条件分支列表，仅 `route` 类型节点使用。

一个简单流程可以理解为链表：

```text
开始 -> 节点A -> 节点B -> 流程结束
```

对应数据结构大致是：

```ts
{
  nodeName: "开始",
  type: "start",
  childNode: {
    nodeName: "节点A",
    type: "action",
    childNode: {
      nodeName: "节点B",
      type: "action",
      childNode: null,
    },
  },
}
```

条件路由则是在链表中插入一个 `route` 节点：

```text
开始
  |
路由
  ├─ 条件1 -> 分支节点
  └─ 条件2
  |
路由后的节点
```

其中：

- `route.conditionNodes` 存放每一个条件分支。
- 每个条件分支本身也是一个节点结构。
- 条件分支里的后续节点仍然通过 `childNode` 继续串联。
- `route.childNode` 表示整个路由执行完后的下一个公共节点。

## 组件职责

### App.vue

[App.vue](/Users/aaa/Desktop/Xiou/workflow/src/App.vue) 持有根节点数据：

```ts
const nodeConfig = ref<INodeConfig>({
  nodeName: "开始",
  type: NodeType.START,
  conditionNodes: [],
});
```

并通过 `v-model:nodeConfig` 传给 `Workflow`：

```vue
<Workflow v-model:nodeConfig="nodeConfig" />
```

因此整个流程数据由外部页面持有，`Workflow` 只负责渲染和通过事件回传更新后的数据。

### Workflow.vue

[Workflow.vue](/Users/aaa/Desktop/Xiou/workflow/src/components/Workflow.vue) 是画布容器组件，主要负责：

- 接收根节点 `nodeConfig`。
- 渲染递归入口 `WorkflowNode`。
- 渲染固定的“流程结束”节点。
- 管理滚动容器和基础画布布局。

页面防抖动处理：

- 外层 `.flow-design-content` 使用 `overflow: hidden`。
- 内层 `.flow-design` 作为唯一滚动容器。
- `.flow-design` 设置 `scrollbar-gutter: stable both-edges`，预留滚动条空间，避免节点增加后滚动条出现导致画布横向跳动。

### WorkflowNode/Index.vue

[Index.vue](/Users/aaa/Desktop/Xiou/workflow/src/components/WorkflowNode/Index.vue) 是递归渲染组件，也是整个 Workflow 的核心。

它先根据 `nodeConfig.type` 选择当前节点组件：

```ts
const componentMap = {
  [NodeType.START]: StartNode,
  [NodeType.ACTION]: ActionNode,
  [NodeType.ROUTE]: RouteNode,
} as const;
```

模板中先渲染当前节点：

```vue
<component
  :is="componentMap[nodeConfig.type]"
  :nodeConfig="nodeConfig"
  @update:nodeConfig="updateNodeConfig"
/>
```

如果当前节点存在 `childNode`，继续递归渲染下一个节点：

```vue
<WorkflowNode
  v-if="nodeConfig.childNode"
  :nodeConfig="nodeConfig.childNode"
  @update:nodeConfig="updateChildNode"
/>
```

这使得普通链路可以无限向下延伸：

```text
WorkflowNode(start)
  -> WorkflowNode(action)
    -> WorkflowNode(route)
      -> WorkflowNode(action)
```

当子节点更新时，`Index.vue` 会把更新后的 `childNode` 合并回当前节点，再向父组件 emit：

```ts
const updateChildNode = (childNode: INodeConfig | null) => {
  emits("update:nodeConfig", {
    ...props.nodeConfig,
    childNode,
  });
};
```

这个设计保证了数据始终由上层持有，下层组件只通过事件通知变更。

### StartNode.vue

[StartNode.vue](/Users/aaa/Desktop/Xiou/workflow/src/components/WorkflowNode/StartNode.vue) 渲染开始节点。

它没有删除按钮，只展示节点卡片和一个 `AddNode`，用于在开始节点后添加新节点。

新增节点后，会把新节点作为 `childNode` 合并回开始节点：

```ts
const updateChildNode = (childNode: INodeConfig | null) => {
  emits("update:nodeConfig", {
    ...props.nodeConfig,
    childNode,
  });
};
```

### ActionNode.vue

[ActionNode.vue](/Users/aaa/Desktop/Xiou/workflow/src/components/WorkflowNode/ActionNode.vue) 渲染普通节点。

普通节点支持两个操作：

- 在当前节点后添加新节点。
- 删除当前节点。

删除普通节点时，不是直接把链路断开，而是把当前节点的 `childNode` 回传给父级：

```ts
const deleteNode = () => {
  emits("update:nodeConfig", props.nodeConfig.childNode ?? null);
};
```

例如：

```text
A -> B -> C
```

删除 `B` 后，`B.childNode` 是 `C`，父级会把原来的 `B` 替换成 `C`：

```text
A -> C
```

### AddNode.vue

[AddNode.vue](/Users/aaa/Desktop/Xiou/workflow/src/components/AddNode.vue) 是添加节点按钮和菜单。

它接收当前插入点后面的节点：

```ts
interface IProps {
  childNode?: INodeConfig | null;
}
```

点击“节点”时，会创建一个普通节点，并把原来的 `childNode` 接到新节点后面：

```ts
{
  nodeName: "节点",
  type: NodeType.ACTION,
  childNode: props.childNode,
}
```

这相当于在链路中间插入节点：

```text
插入前：A -> C
插入后：A -> B -> C
```

点击“条件”时，会创建一个路由节点：

```ts
{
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
}
```

这里的关键点是：原本插入点后面的节点会接到第一个条件分支后面。

例如：

```text
插入前：A -> C
插入条件后：

A -> 路由
     ├─ 条件1 -> C
     └─ 条件2
```

`AddNode` 的 Popover 使用点击触发，并在选择菜单项后自动关闭，避免 hover 触发带来的交互不稳定。

### RouteNode.vue

[RouteNode.vue](/Users/aaa/Desktop/Xiou/workflow/src/components/WorkflowNode/RouteNode.vue) 负责条件路由节点，是当前项目中逻辑最复杂的组件。

它主要处理：

- 渲染多条件分支。
- 每个条件分支内部继续递归渲染子节点。
- 新增条件。
- 删除条件。
- 条件只剩一个时，自动提升分支并移除路由节点。

#### 路由渲染逻辑

`RouteNode` 会遍历 `conditionNodes`：

```vue
<div class="col-box" v-for="(item, index) in conditionNodes" :key="index">
  ...
</div>
```

每个条件分支都包含：

- 条件卡片。
- 条件后的 `AddNode`。
- 条件分支自己的递归 `WorkflowNode`。

```vue
<WorkflowNode v-if="item.childNode" v-model:nodeConfig="item.childNode" />
```

这意味着每个分支下面都可以继续添加普通节点或新的条件路由，形成嵌套路由。

#### 新增条件

新增条件时，组件不会直接 `push` 修改 `props.nodeConfig.conditionNodes`。而是创建一个新的数组：

```ts
const nextConditionNodes = [
  ...conditionNodes.value,
  {
    nodeName: `条件${conditionNodes.value.length + 1}`,
    type: NodeType.CONDITION,
    childNode: null,
  },
];
```

然后 emit 新的路由节点数据：

```ts
emits("update:nodeConfig", {
  ...props.nodeConfig,
  conditionNodes: nextConditionNodes,
});
```

这样做的原因：

- 避免直接修改 props。
- 保持 Vue 单向数据流。
- 让父组件始终拿到完整的新节点配置。

#### 删除条件

删除条件时，先生成删除后的条件数组：

```ts
const nextConditionNodes = conditionNodes.value.filter(
  (_, itemIndex) => itemIndex !== index,
);
```

如果删除后仍然有多个条件，则保留当前路由节点，只更新 `conditionNodes`：

```ts
emits("update:nodeConfig", {
  ...props.nodeConfig,
  conditionNodes: nextConditionNodes,
});
```

如果删除后只剩一个条件，说明这个路由已经没有分支意义，需要移除路由结构。

例如：

```text
删除前：

路由
├─ 条件1 -> A
└─ 条件2
|
B
```

删除 `条件2` 后，只剩：

```text
条件1 -> A
|
B
```

此时组件会把 `条件1` 的子链路提升为当前节点，并把路由后续节点 `B` 接到这条链路的尾部：

```text
A -> B
```

对应逻辑是：

```ts
const promotedNode = appendTailNode(
  lastConditionNode.childNode,
  props.nodeConfig.childNode,
);

emits("update:nodeConfig", promotedNode);
```

#### appendTailNode 逻辑

`appendTailNode` 用于把一个节点接到另一条节点链路的最后。

```ts
const appendTailNode = (
  nodeConfig: INodeConfig | null | undefined,
  appendNode: INodeConfig | null | undefined,
): INodeConfig | null => {
  if (!nodeConfig) {
    return appendNode ?? null;
  }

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
```

它的作用可以用这个例子理解：

```text
nodeConfig: A -> C
appendNode: D

结果：A -> C -> D
```

这个函数也使用不可变更新：每一层都返回新的节点对象，而不是直接修改原对象。

## 数据更新原则

整个 Workflow 遵循同一个数据原则：

```text
父组件持有数据 -> 子组件展示数据 -> 子组件 emit 新数据 -> 父组件更新数据
```

优点：

- 数据来源清晰。
- 递归组件更容易维护。
- 删除、插入、提升节点时不会直接修改 props。
- 后续接入保存、撤销、校验、导入导出会更方便。

## 样式实现

Workflow 的样式分为两部分：

- [Workflow.vue](/Users/aaa/Desktop/Xiou/workflow/src/components/Workflow.vue)：画布容器、缩放控件、结束节点。
- [workflow.css](/Users/aaa/Desktop/Xiou/workflow/src/styles/workflow.css)：通用节点卡片、删除按钮、添加按钮、连线基础样式。

公共样式抽到 `workflow.css` 的原因：

- `StartNode`、`ActionNode`、`RouteNode` 都需要统一卡片视觉。
- 避免多个组件重复维护 `.node-wrap`、`.node-card` 等样式。
- 条件节点和普通节点可以通过不同 class 控制颜色和局部差异。

页面抖动优化：

- 只保留 `.flow-design` 一个滚动容器。
- 使用 `scrollbar-gutter: stable both-edges` 保持滚动条空间稳定。
- 添加按钮 hover 不做位移变换，避免鼠标移入时造成细微布局变化。

## 扩展建议

后续可以继续扩展：

- 节点编辑弹窗。
- 条件表达式配置。
- 节点拖拽排序。
- 流程 JSON 导入导出。
- 节点校验和错误态展示。
- 撤销、重做。
- 节点唯一 ID，替代当前 `v-for` 中的 index key。
- 流程保存接口和后端数据映射。

## 当前注意事项

- 当前节点没有唯一 ID，条件列表渲染暂时使用 `index` 作为 key。
- `CONDITION` 类型主要作为路由分支的数据类型，目前没有单独映射到独立组件。
- 删除路由条件时，如果只剩一个分支，会自动移除路由结构，这是为了避免无意义的单分支路由。
- `components.d.ts` 是自动生成声明文件，组件增删后可能会被工具更新。
