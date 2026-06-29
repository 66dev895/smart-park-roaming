<template>
  <div v-if="store.selectedPOIData" class="poi-panel">
    <div class="poi-header">
      <h3>{{ store.selectedPOIData.icon }} {{ store.selectedPOIData.name }}</h3>
      <button @click="store.selectPOI(null)">✕</button>
    </div>
    <p class="poi-desc">{{ store.selectedPOIData.desc }}</p>

    <!-- Stats -->
    <div class="poi-stats" v-if="store.selectedPOIData.stats">
      <div v-for="(v, k) in store.selectedPOIData.stats" :key="k" class="stat-item">
        <span class="stat-label">{{ k }}</span>
        <span class="stat-value">{{ v }}</span>
      </div>
    </div>

    <!-- Mini chart placeholder -->
    <div class="mini-chart" v-if="store.selectedPOIData.id === 'rd'">
      <h5>📊 今日能耗</h5>
      <div class="mock-bar-chart">
        <div v-for="h in 24" :key="h" class="mock-bar" :style="{height: (20 + Math.random()*60)+'px'}"></div>
      </div>
    </div>

    <!-- Floor switching for buildings -->
    <div v-if="store.selectedPOIData.floors" class="floor-section">
      <h5>🏢 楼层切换</h5>
      <div class="floor-buttons">
        <button
          v-for="(f, i) in store.selectedPOIData.floors" :key="i"
          :class="{ active: store.activeFloor === i }"
          @click="store.setActiveFloor(i)"
        >{{ f }}</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { useRoamingStore } from '../stores/roaming'
const store = useRoamingStore()
</script>

<style scoped>
.poi-panel {
  position: absolute; top: 12px; right: 12px; z-index: 5;
  width: 260px; max-height: calc(100vh - 60px); overflow-y: auto;
  background: rgba(0,0,0,0.8); border: 1px solid rgba(255,255,255,0.15);
  border-radius: 10px; padding: 14px; backdrop-filter: blur(8px);
}

.poi-header {
  display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;
  h3 { color: #fff; font-size: 15px; }
  button {
    background: none; border: none; color: #888; cursor: pointer; font-size: 16px;
    &:hover { color: #f85149; }
  }
}

.poi-desc { color: #aaa; font-size: 13px; margin-bottom: 10px; line-height: 1.5; }

.poi-stats {
  display: grid; grid-template-columns: 1fr 1fr; gap: 6px; margin-bottom: 12px;
  .stat-item {
    background: rgba(255,255,255,0.06); border-radius: 6px; padding: 8px;
    display: flex; flex-direction: column; align-items: center;
    .stat-label { font-size: 10px; color: #666; text-transform: uppercase; }
    .stat-value { font-size: 16px; font-weight: 700; color: #58a6ff; }
  }
}

.mini-chart {
  margin-bottom: 12px;
  h5 { font-size: 12px; color: #888; margin-bottom: 6px; }
  .mock-bar-chart {
    display: flex; gap: 2px; align-items: flex-end; height: 70px; padding: 4px 0;
    .mock-bar { flex: 1; background: #3b82f6; border-radius: 2px 2px 0 0; opacity: 0.6; min-height: 4px; }
  }
}

.floor-section {
  h5 { font-size: 12px; color: #888; margin-bottom: 6px; }
  .floor-buttons { display: flex; flex-direction: column; gap: 4px; }
  button {
    display: block; width: 100%; text-align: left; padding: 6px 10px;
    background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.08);
    color: #ccc; border-radius: 4px; cursor: pointer; font-size: 12px;
    &:hover { background: rgba(255,255,255,0.1); }
    &.active { background: rgba(59, 130, 246, 0.3); border-color: #3b82f6; color: #fff; }
  }
}
</style>
