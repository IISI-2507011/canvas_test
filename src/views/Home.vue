<template>
  <div class="home">
    <h1>Canvas 圖表測試專案</h1>
    <p class="subtitle">探索各種互動式圖表類型</p>
    <div class="features">
      <div class="feature-badge">
        🖱️ 支援拖拉互動
      </div>
      <div class="feature-badge">
        🎨 自定義樣式
      </div>
      <div class="feature-badge">
        📊 即時數據更新
      </div>
    </div>
    <div class="navigation">
      <router-link to="/line-chart" class="nav-button line-chart">
        📈 點線圖測試
        <span class="description">拖拉數據點調整位置</span>
      </router-link>
      <router-link to="/bar-chart" class="nav-button bar-chart">
        📊 條狀圖測試
        <span class="description">拖拉條狀調整數值</span>
      </router-link>
      <router-link to="/pie-chart" class="nav-button pie-chart">
        🥧 圓餅圖測試
        <span class="description">拖拉切片調整比例</span>
      </router-link>
      <router-link to="/scatter-chart" class="nav-button scatter-chart">
        🔘 散點圖測試
        <span class="description">拖拉散點改變位置</span>
      </router-link>
      <router-link to="/radar-chart" class="nav-button radar-chart">
        🕸️ 雷達圖測試
        <span class="description">拖拉數據點調整數值</span>
      </router-link>
      <router-link to="/doughnut-chart" class="nav-button doughnut-chart">
        🍩 甜甜圈圖測試
        <span class="description">拖拉調整切片大小</span>
      </router-link>
      <router-link to="/area-chart" class="nav-button area-chart">
        📈 面積圖測試
        <span class="description">時間序列數據趨勢分析</span>
      </router-link>
      <router-link to="/waterfall-chart" class="nav-button waterfall-chart">
        🌊 瀑布圖測試
        <span class="description">累積變化流程分析</span>
      </router-link>
      <router-link to="/gauge-chart" class="nav-button gauge-chart">
        ⏱️ 儀表板圖測試
        <span class="description">KPI 和指標監控面板</span>
      </router-link>
      <router-link to="/signature-demo" class="nav-button signature-demo">
        ✍️ Canvas 手寫簽名板
        <span class="description">體驗互動式手寫功能</span>
      </router-link>
      <router-link to="/particle-demo" class="nav-button particle-demo">
        🌟 Canvas 動態粒子動畫
        <span class="description">動態粒子效果展示</span>
      </router-link>
      <router-link to="/filter-demo" class="nav-button filter-demo">
        🖼️ Canvas 圖片濾鏡
        <span class="description">體驗灰階濾鏡與圖片處理</span>
      </router-link>
      <router-link to="/circle-progress-demo" class="nav-button circle-progress-demo">
        🟢 Canvas 圓形進度條
        <span class="description">動態圓環進度動畫</span>
      </router-link>
      <router-link to="/text-effect-demo" class="nav-button text-effect-demo">
        ✨ Canvas 文字特效
        <span class="description">陰影與漸層文字渲染</span>
      </router-link>
      <router-link to="/polygon-demo" class="nav-button polygon-demo">
        🔷 Canvas 多邊形繪製
        <span class="description">自訂邊數的多邊形</span>
      </router-link>
      <router-link to="/color-ring-demo" class="nav-button color-ring-demo">
        🟠 彩色圓環分段進度條
        <span class="description">多段顏色進度圈</span>
      </router-link>
      <router-link to="/smooth-signature-demo" class="nav-button smooth-signature-demo">
        🖊️ 手寫簽名板（平滑曲線）
        <span class="description">貝茲曲線自然手寫</span>
      </router-link>
      <router-link to="/radar-scan-demo" class="nav-button radar-scan-demo">
        🟢 雷達掃描動畫
        <span class="description">旋轉扇形雷達效果</span>
      </router-link>
      <router-link to="/mouse-particle-demo" class="nav-button mouse-particle-demo">
        ✨ 粒子跟隨滑鼠
        <span class="description">滑鼠移動粒子聚集</span>
      </router-link>
      <router-link to="/puzzle-demo" class="nav-button puzzle-demo">
        🧩 互動式拼圖遊戲
        <span class="description">拖曳拼圖完成挑戰</span>
      </router-link>
      <router-link to="/wave-text-demo" class="nav-button wave-text-demo">
        🌊 文字波浪動畫
        <span class="description">文字上下波動動畫</span>
      </router-link>
    </div>
  </div>
</template>

<script>
export default {
  name: 'Home'
}
</script>

<style scoped>
.home {
  text-align: center;
  padding: 40px 20px;
  max-width: 1200px;
  margin: 0 auto;
}

h1 {
  color: #2c3e50;
  margin-bottom: 10px;
  font-size: 2.5em;
}

.subtitle {
  color: #666;
  font-size: 1.2em;
  margin-bottom: 30px;
}

.features {
  display: flex;
  justify-content: center;
  gap: 20px;
  margin-bottom: 40px;
  flex-wrap: wrap;
}

.feature-badge {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 10px 20px;
  border-radius: 25px;
  font-size: 14px;
  font-weight: bold;
  box-shadow: 0 2px 10px rgba(0,0,0,0.1);
}

.navigation {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 25px;
  justify-content: center;
}

.nav-button {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 25px 20px;
  color: white;
  text-decoration: none;
  border-radius: 15px;
  font-size: 18px;
  font-weight: bold;
  transition: all 0.3s ease;
  box-shadow: 0 4px 15px rgba(0,0,0,0.1);
  position: relative;
  overflow: hidden;
}

.nav-button:hover {
  transform: translateY(-5px);
  box-shadow: 0 8px 25px rgba(0,0,0,0.2);
}

.nav-button::before {
  content: '';
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(255,255,255,0.2), transparent);
  transition: left 0.5s;
}

.nav-button:hover::before {
  left: 100%;
}

.description {
  font-size: 14px;
  font-weight: normal;
  margin-top: 8px;
  opacity: 0.9;
}

.line-chart {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.bar-chart {
  background: linear-gradient(135deg, #4CAF50 0%, #45a049 100%);
}

.pie-chart {
  background: linear-gradient(135deg, #FF6384 0%, #e55370 100%);
}

.scatter-chart {
  background: linear-gradient(135deg, #36A2EB 0%, #2a8bc9 100%);
}

.radar-chart {
  background: linear-gradient(135deg, #9966FF 0%, #8552d8 100%);
}

.doughnut-chart {
  background: linear-gradient(135deg, #4BC0C0 0%, #3aa8a8 100%);
}

.area-chart {
  background: linear-gradient(135deg, #FF9F40 0%, #e68a2e 100%);
}

.waterfall-chart {
  background: linear-gradient(135deg, #2196F3 0%, #1976D2 100%);
}

.heatmap-chart {
  background: linear-gradient(135deg, #9C27B0 0%, #7B1FA2 100%);
}

.gauge-chart {
  background: linear-gradient(135deg, #4CAF50 0%, #388E3C 100%);
}

@media (max-width: 768px) {
  .navigation {
    grid-template-columns: 1fr;
    gap: 20px;
  }
  
  .nav-button {
    padding: 20px 15px;
    font-size: 16px;
  }
  
  h1 {
    font-size: 2em;
  }
}
</style>
