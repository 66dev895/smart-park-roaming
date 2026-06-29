# 🌍 智慧园区场景漫游系统

> Vue3 + Cesium.js — 3D 地理级园区漫游、自动巡航、POI 标注、天气系统

## 功能

- 🌍 **3D 地球场景** — Cesium 加载真实地形 + OSM 建筑白模 + 园区边界 GeoJSON
- 🚶 **第一人称漫游** — WASD 键盘移动，鼠标控制视角，滚轮调整速度
- 🚁 **自动巡航路线** — 预设"领导参观"和"安防巡逻"2条路线，镜头自动沿路径飞行
- 📍 **POI 信息点** — 6个园区标记（入口、研发楼、景观湖、展厅、餐厅、停车场），点击弹出详情
- 🌦️ **天气系统** — 晴天/雨天/雪天/雾天实时切换（Cesium PostProcessStage 着色器效果）
- 🕐 **时间系统** — 拖拽一天的 24 小时，场景光照实时变化
- 🏢 **楼层切换** — 研发中心支持楼层分层查看（B1-F12）
- 📊 **数据面板** — POI 详情带统计数据，能耗 mock 柱状图

## 技术栈

| 层 | 技术 |
|---|------|
| 框架 | Vue 3 (Composition API + Pinia) |
| 3D 引擎 | Cesium.js (CDN) |
| 地形 | Cesium World Terrain |
| 建筑 | Cesium OSM Buildings |
| 数据覆盖 | GeoJSON 边界 + Entity POI 标注 |
| 后处理 | PostProcessStage 着色器（天气效果） |
| 样式 | Less |
| 构建 | Vite |

## 快速启动

```bash
npm install
npm run dev
```

打开 http://localhost:3002

> **注意**: 首次加载需要 Cesium Ion Token（代码中已内置一个默认 token）。如需替换自己的 token，请前往 [cesium.com/ion](https://cesium.com/ion) 注册免费账号获取。

## 操作说明

### 轨道模式（默认）
- 鼠标左键旋转 | 滚轮缩放 | 中键平移

### 步行漫游模式
- 点击画布锁定鼠标
- **WASD** 前后左右移动 | **Q/E** 升降 | **鼠标** 控制视角
- 底部滚轮调整移动速度

### 自动巡航模式
- 从左侧面板选择路线
- 镜头自动沿路径飞越
- 点击"停止巡航"退出

### 其他
- 左侧面板：切换模式、天气、时间
- 右侧面板：点击场景中的 POI 标记查看详情
