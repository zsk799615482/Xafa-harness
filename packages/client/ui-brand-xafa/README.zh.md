---
description: "西安美术学院设计艺术学院在侧栏和工作区展示的标志与产品全称。"
kind: "package-reference"
---

# @deepseek-ai/dsh-client-ui-brand-xafa

[English](README.md) | 中文

## 概述

发布的 Web 组合在所有构建配置下都用本包替代 `ui-brand-official`。侧栏展示学院标志，空白工作区在产品全称上方并排展示学校和学院标志。

## 目录

- [使用本包](#use-this-package)
- [了解实现](#understand-the-implementation)
- [延伸阅读](#further-exploration)
- [模型体验](#model-experience)
- [已知限制与延后工作](#known-limitations-and-deferred-work)
- [开发备注](#dev-note)

-----

<a id="use-this-package"></a>
## 使用本包

发布的 Web 组合已经挂载本插件。它不接受配置，也没有插件页开关；美术参数是固定的展示内容。

### 侧边栏品牌

侧栏按当前主题显示学院原版组合标志，旁边没有独立字标。展开时使用大标志，收起时缩到侧栏切换按钮内。

### 首页品牌

学校和学院标志从左到右并排显示，下方显示产品全称；调用方传入标题时优先显示该标题。工作区没有外层底板，输入框和工作区选择控件保留各自的材质。

### 替换品牌

使用其他标识的部署可自行提供 `sidebar.brand.mark`、`sidebar.brand.name`、`conversation.hero.brand.mark` 和 `conversation.hero.brand.title`。

-----

<a id="understand-the-implementation"></a>
## 了解实现

<details>
<summary>实现细节——点击展开</summary>

[浏览器插件](src/client/index.ts) 一起注册侧栏的标志位和名称位。名称位不输出文字，避免显示外壳的默认字标。首页和登录页从同一词典读取产品全称。

</details>

-----

<a id="further-exploration"></a>
## 延伸阅读

品牌表面不够用时阅读以下页面。它们从本包占据的 slot 一直讲到渲染它们的外壳。

- [ui-sidebar](../ui-sidebar/README.zh.md) —— 声明 `sidebar.brand.mark` 与 `sidebar.brand.name` 并渲染其回退内容。
- [ui-conversation](../ui-conversation/README.zh.md) —— 声明首页标志和标题的插槽。
- [ui-brand-official](../ui-brand-official/README.zh.md) —— 本包在 Web 组合中替代的官方占位者组。
- [Web 客户端架构](../../../docs/subsystems/web-client.zh.md) —— 浏览器插件行如何加载并注册 slot。

-----

<a id="model-experience"></a>
## 模型体验

无，本包只提供浏览器展示，没有任何内容进入模型请求。

#### KV Cache 影响

无；本包既不组装也不发送 provider 请求。

## 已知限制与延后工作

<a id="known-limitations-and-deferred-work"></a>

这些限制界定了品牌展示的提供方式。它们是当前的包约束，不是品牌设计比较或任务清单。

- **一组占位者** —— 其他展示应放在占据相同 slot 的另一个 Cordis 包中。
- **浏览器标题独立** —— `DSH_CLIENT_TITLE` 在构建时选择标题文本，而不是通过 UI slot。

<a id="dev-note"></a>
### 开发备注

<details>
<summary>维护者工作上下文——点击展开</summary>

无。

</details>
