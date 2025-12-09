<template>
  <div class="scatter-chart-container">
    <h1>Canvas 散點圖測試</h1>
    <div class="back-button">
      <router-link to="/" class="btn-back">← 返回首頁</router-link>
    </div>
    
    <canvas 
      ref="scatterCanvas" 
      width="800" 
      height="600"
      class="chart-canvas"
      @click="addPointOnClick"
      @mousedown="onMouseDown"
      @mousemove="onMouseMoveForDrag"
      @mouseup="onMouseUp"
      @mouseleave="onMouseLeave"
    ></canvas>
    
    <div class="controls">
      <button @click="drawScatterChart" class="btn">繪製散點圖</button>
      <button @click="addRandomPoints" class="btn">增加隨機點 (10個)</button>
      <button @click="toggleTrendLine" class="btn">{{ showTrendLine ? '隱藏' : '顯示' }}趨勢線</button>
      <button @click="toggleClusters" class="btn">{{ showClusters ? '隱藏' : '顯示' }}分群</button>
      <button @click="clearCanvas" class="btn clear">清除畫布</button>
    </div>
    
    <div class="data-controls">
      <div class="input-group">
        <label>X座標:</label>
        <input v-model.number="newX" type="number" placeholder="X值" min="0" max="700">
      </div>
      <div class="input-group">
        <label>Y座標:</label>
        <input v-model.number="newY" type="number" placeholder="Y值" min="0" max="500">
      </div>
      <div class="input-group">
        <label>大小:</label>
        <input v-model.number="newSize" type="number" placeholder="點大小" min="2" max="20" value="5">
      </div>
      <div class="input-group">
        <label>顏色:</label>
        <select v-model="newColor">
          <option value="#FF6384">紅色</option>
          <option value="#36A2EB">藍色</option>
          <option value="#FFCE56">黃色</option>
          <option value="#4BC0C0">青色</option>
          <option value="#9966FF">紫色</option>
          <option value="#FF9F40">橙色</option>
        </select>
      </div>
      <button @click="addCustomPoint" class="btn">新增自定義點</button>
    </div>
    
    <div class="info">
      <p><strong>提示：</strong>點擊畫布可以直接添加散點！</p>
      <p><strong>拖拉功能：</strong>點擊並拖拉任何散點來改變其位置！</p>
      <p><strong>統計信息：</strong></p>
      <ul>
        <li>總點數: {{ chartData.length }}</li>
        <li>平均X: {{ averageX.toFixed(2) }}</li>
        <li>平均Y: {{ averageY.toFixed(2) }}</li>
        <li v-if="showTrendLine">相關係數: {{ correlation.toFixed(3) }}</li>
      </ul>
    </div>
    
    <div class="data-display">
      <h3>散點數據 (最近10個):</h3>
      <div class="data-list">
        <div v-for="(point, index) in recentPoints" :key="index" class="data-item">
          <div class="color-indicator" :style="{ backgroundColor: point.color }"></div>
          <span>X: {{ point.x }}, Y: {{ point.y }}, 大小: {{ point.size }}</span>
          <button @click="removePoint(chartData.length - recentPoints.length + index)" class="btn-remove">×</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'ScatterChartTest',
  data() {
    return {
      chartData: [
        { x: 100, y: 200, size: 5, color: '#FF6384' },
        { x: 150, y: 180, size: 8, color: '#36A2EB' },
        { x: 200, y: 160, size: 6, color: '#FFCE56' },
        { x: 250, y: 140, size: 7, color: '#4BC0C0' },
        { x: 300, y: 120, size: 5, color: '#9966FF' },
        { x: 350, y: 100, size: 9, color: '#FF9F40' },
        { x: 400, y: 90, size: 4, color: '#FF6384' },
        { x: 450, y: 80, size: 6, color: '#36A2EB' },
        { x: 500, y: 70, size: 7, color: '#FFCE56' },
        { x: 550, y: 60, size: 8, color: '#4BC0C0' }
      ],
      newX: 0,
      newY: 0,
      newSize: 5,
      newColor: '#FF6384',
      showTrendLine: false,
      showClusters: false,
      isDragging: false,
      dragIndex: -1
    }
  },
  computed: {
    averageX() {
      if (this.chartData.length === 0) return 0;
      return this.chartData.reduce((sum, point) => sum + point.x, 0) / this.chartData.length;
    },
    averageY() {
      if (this.chartData.length === 0) return 0;
      return this.chartData.reduce((sum, point) => sum + point.y, 0) / this.chartData.length;
    },
    correlation() {
      if (this.chartData.length < 2) return 0;
      
      const n = this.chartData.length;
      const sumX = this.chartData.reduce((sum, p) => sum + p.x, 0);
      const sumY = this.chartData.reduce((sum, p) => sum + p.y, 0);
      const sumXY = this.chartData.reduce((sum, p) => sum + p.x * p.y, 0);
      const sumX2 = this.chartData.reduce((sum, p) => sum + p.x * p.x, 0);
      const sumY2 = this.chartData.reduce((sum, p) => sum + p.y * p.y, 0);
      
      const numerator = n * sumXY - sumX * sumY;
      const denominator = Math.sqrt((n * sumX2 - sumX * sumX) * (n * sumY2 - sumY * sumY));
      
      return denominator === 0 ? 0 : numerator / denominator;
    },
    recentPoints() {
      return this.chartData.slice(-10);
    }
  },
  mounted() {
    this.drawScatterChart();
  },
  methods: {
    drawScatterChart() {
      const canvas = this.$refs.scatterCanvas;
      const ctx = canvas.getContext('2d');
      
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      // 繪製座標軸和網格
      this.drawAxesAndGrid(ctx, canvas);
      
      if (this.chartData.length === 0) return;
      
      // 繪製分群背景（如果啟用）
      if (this.showClusters) {
        this.drawClusters(ctx);
      }
      
      // 繪製趨勢線（如果啟用）
      if (this.showTrendLine && this.chartData.length > 1) {
        this.drawTrendLine(ctx);
      }
      
      // 繪製散點
      this.chartData.forEach((point, index) => {
        ctx.beginPath();
        ctx.arc(point.x + 50, 550 - point.y, point.size, 0, 2 * Math.PI);
        ctx.fillStyle = point.color;
        ctx.fill();
        
        // 繪製邊框
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 2;
        ctx.stroke();
        
        // 如果正在拖拉這個點，給它特殊的視覺效果
        if (this.isDragging && this.dragIndex === index) {
          ctx.beginPath();
          ctx.arc(point.x + 50, 550 - point.y, point.size + 3, 0, 2 * Math.PI);
          ctx.strokeStyle = '#00FF00';
          ctx.lineWidth = 3;
          ctx.stroke();
        }
        
        // 添加透明效果
        ctx.globalAlpha = 0.8;
        ctx.fill();
        ctx.globalAlpha = 1;
      });
    },
    
    drawAxesAndGrid(ctx, canvas) {
      const padding = 50;
      
      // 繪製網格
      ctx.strokeStyle = '#f0f0f0';
      ctx.lineWidth = 1;
      
      // 垂直網格線
      for (let x = padding; x < canvas.width - padding; x += 50) {
        ctx.beginPath();
        ctx.moveTo(x, padding);
        ctx.lineTo(x, canvas.height - padding);
        ctx.stroke();
      }
      
      // 水平網格線
      for (let y = padding; y < canvas.height - padding; y += 50) {
        ctx.beginPath();
        ctx.moveTo(padding, y);
        ctx.lineTo(canvas.width - padding, y);
        ctx.stroke();
      }
      
      // 繪製座標軸
      ctx.strokeStyle = '#333';
      ctx.lineWidth = 2;
      
      // Y軸
      ctx.beginPath();
      ctx.moveTo(padding, padding);
      ctx.lineTo(padding, canvas.height - padding);
      ctx.stroke();
      
      // X軸
      ctx.beginPath();
      ctx.moveTo(padding, canvas.height - padding);
      ctx.lineTo(canvas.width - padding, canvas.height - padding);
      ctx.stroke();
      
      // 繪製刻度標籤
      ctx.fillStyle = '#666';
      ctx.font = '12px Arial';
      ctx.textAlign = 'center';
      
      // X軸標籤
      for (let i = 0; i <= 700; i += 100) {
        const x = padding + (i / 700) * (canvas.width - padding * 2);
        ctx.fillText(i, x, canvas.height - padding + 20);
      }
      
      // Y軸標籤
      ctx.textAlign = 'right';
      for (let i = 0; i <= 500; i += 100) {
        const y = canvas.height - padding - (i / 500) * (canvas.height - padding * 2);
        ctx.fillText(i, padding - 10, y + 4);
      }
    },
    
    drawTrendLine(ctx) {
      // 計算線性回歸
      const n = this.chartData.length;
      const sumX = this.chartData.reduce((sum, p) => sum + p.x, 0);
      const sumY = this.chartData.reduce((sum, p) => sum + p.y, 0);
      const sumXY = this.chartData.reduce((sum, p) => sum + p.x * p.y, 0);
      const sumX2 = this.chartData.reduce((sum, p) => sum + p.x * p.x, 0);
      
      const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
      const intercept = (sumY - slope * sumX) / n;
      
      // 繪製趨勢線
      ctx.beginPath();
      ctx.strokeStyle = '#ff0000';
      ctx.lineWidth = 3;
      ctx.setLineDash([5, 5]);
      
      const startX = 50;
      const endX = 750;
      const startY = 550 - (slope * 0 + intercept);
      const endY = 550 - (slope * 700 + intercept);
      
      ctx.moveTo(startX, startY);
      ctx.lineTo(endX, endY);
      ctx.stroke();
      ctx.setLineDash([]);
    },
    
    drawClusters(ctx) {
      // 簡單的K-means分群視覺化（3個群）
      const clusters = this.performKMeans(3);
      const colors = ['rgba(255, 99, 132, 0.1)', 'rgba(54, 162, 235, 0.1)', 'rgba(255, 206, 86, 0.1)'];
      
      clusters.forEach((cluster, index) => {
        if (cluster.points.length > 0) {
          // 繪製群集範圍
          const centerX = cluster.center.x + 50;
          const centerY = 550 - cluster.center.y;
          const radius = cluster.radius;
          
          ctx.beginPath();
          ctx.arc(centerX, centerY, radius, 0, 2 * Math.PI);
          ctx.fillStyle = colors[index];
          ctx.fill();
          
          // 繪製群集中心
          ctx.beginPath();
          ctx.arc(centerX, centerY, 8, 0, 2 * Math.PI);
          ctx.fillStyle = colors[index].replace('0.1', '0.8');
          ctx.fill();
          ctx.strokeStyle = '#333';
          ctx.lineWidth = 2;
          ctx.stroke();
        }
      });
    },
    
    performKMeans(k) {
      if (this.chartData.length < k) return [];
      
      // 初始化中心點
      let centers = [];
      for (let i = 0; i < k; i++) {
        centers.push({
          x: Math.random() * 700,
          y: Math.random() * 500
        });
      }
      
      // 進行幾次迭代
      for (let iter = 0; iter < 10; iter++) {
        const clusters = centers.map(() => ({ points: [], center: null, radius: 0 }));
        
        // 分配點到最近的中心
        this.chartData.forEach(point => {
          let minDist = Infinity;
          let clusterIndex = 0;
          
          centers.forEach((center, i) => {
            const dist = Math.sqrt((point.x - center.x) ** 2 + (point.y - center.y) ** 2);
            if (dist < minDist) {
              minDist = dist;
              clusterIndex = i;
            }
          });
          
          clusters[clusterIndex].points.push(point);
        });
        
        // 更新中心點
        clusters.forEach((cluster, i) => {
          if (cluster.points.length > 0) {
            const avgX = cluster.points.reduce((sum, p) => sum + p.x, 0) / cluster.points.length;
            const avgY = cluster.points.reduce((sum, p) => sum + p.y, 0) / cluster.points.length;
            centers[i] = { x: avgX, y: avgY };
            
            // 計算半徑
            const maxDist = Math.max(...cluster.points.map(p => 
              Math.sqrt((p.x - avgX) ** 2 + (p.y - avgY) ** 2)
            ));
            cluster.radius = maxDist + 20;
            cluster.center = centers[i];
          }
        });
      }
      
      return centers.map((center, i) => ({
        center,
        points: this.chartData.filter(point => {
          let minDist = Infinity;
          let clusterIndex = 0;
          
          centers.forEach((c, j) => {
            const dist = Math.sqrt((point.x - c.x) ** 2 + (point.y - c.y) ** 2);
            if (dist < minDist) {
              minDist = dist;
              clusterIndex = j;
            }
          });
          
          return clusterIndex === i;
        }),
        radius: 0
      }));
    },
    
    addPointOnClick(event) {
      if (this.isDragging) return; // 如果正在拖拉，不要添加新點
      
      const canvas = this.$refs.scatterCanvas;
      const rect = canvas.getBoundingClientRect();
      const x = event.clientX - rect.left - 50;
      const y = 550 - (event.clientY - rect.top);
      
      if (x >= 0 && x <= 700 && y >= 0 && y <= 500) {
        const colors = ['#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0', '#9966FF', '#FF9F40'];
        this.chartData.push({
          x: Math.round(x),
          y: Math.round(y),
          size: Math.floor(Math.random() * 6) + 4,
          color: colors[Math.floor(Math.random() * colors.length)]
        });
        
        this.drawScatterChart();
      }
    },
    
    onMouseDown(event) {
      const canvas = this.$refs.scatterCanvas;
      const rect = canvas.getBoundingClientRect();
      const mouseX = event.clientX - rect.left;
      const mouseY = event.clientY - rect.top;
      
      // 檢查是否點擊到某個數據點
      for (let i = 0; i < this.chartData.length; i++) {
        const point = this.chartData[i];
        const canvasX = point.x + 50;
        const canvasY = 550 - point.y;
        const distance = Math.sqrt(
          (mouseX - canvasX) ** 2 + (mouseY - canvasY) ** 2
        );
        
        if (distance <= point.size + 5) {
          this.isDragging = true;
          this.dragIndex = i;
          canvas.style.cursor = 'grabbing';
          event.preventDefault(); // 防止觸發 addPointOnClick
          break;
        }
      }
    },
    
    onMouseMoveForDrag(event) {
      const canvas = this.$refs.scatterCanvas;
      const rect = canvas.getBoundingClientRect();
      const mouseX = event.clientX - rect.left;
      const mouseY = event.clientY - rect.top;
      
      if (this.isDragging && this.dragIndex !== -1) {
        // 更新被拖拉點的位置
        const newX = Math.max(0, Math.min(700, mouseX - 50));
        const newY = Math.max(0, Math.min(500, 550 - mouseY));
        
        this.chartData[this.dragIndex].x = Math.round(newX);
        this.chartData[this.dragIndex].y = Math.round(newY);
        
        this.drawScatterChart();
      } else {
        // 檢查滑鼠是否在某個數據點上方
        let overPoint = false;
        for (let i = 0; i < this.chartData.length; i++) {
          const point = this.chartData[i];
          const canvasX = point.x + 50;
          const canvasY = 550 - point.y;
          const distance = Math.sqrt(
            (mouseX - canvasX) ** 2 + (mouseY - canvasY) ** 2
          );
          
          if (distance <= point.size + 5) {
            overPoint = true;
            break;
          }
        }
        
        canvas.style.cursor = overPoint ? 'grab' : 'crosshair';
      }
    },
    
    onMouseUp() {
      this.isDragging = false;
      this.dragIndex = -1;
      const canvas = this.$refs.scatterCanvas;
      canvas.style.cursor = 'crosshair';
    },
    
    onMouseLeave() {
      this.isDragging = false;
      this.dragIndex = -1;
      const canvas = this.$refs.scatterCanvas;
      canvas.style.cursor = 'crosshair';
    },
    
    addRandomPoints() {
      const colors = ['#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0', '#9966FF', '#FF9F40'];
      
      for (let i = 0; i < 10; i++) {
        this.chartData.push({
          x: Math.floor(Math.random() * 700),
          y: Math.floor(Math.random() * 500),
          size: Math.floor(Math.random() * 8) + 3,
          color: colors[Math.floor(Math.random() * colors.length)]
        });
      }
      
      this.drawScatterChart();
    },
    
    addCustomPoint() {
      if (this.newX >= 0 && this.newX <= 700 && this.newY >= 0 && this.newY <= 500 && this.newSize > 0) {
        this.chartData.push({
          x: this.newX,
          y: this.newY,
          size: this.newSize,
          color: this.newColor
        });
        
        this.newX = 0;
        this.newY = 0;
        this.newSize = 5;
        this.drawScatterChart();
      }
    },
    
    removePoint(index) {
      this.chartData.splice(index, 1);
      this.drawScatterChart();
    },
    
    toggleTrendLine() {
      this.showTrendLine = !this.showTrendLine;
      this.drawScatterChart();
    },
    
    toggleClusters() {
      this.showClusters = !this.showClusters;
      this.drawScatterChart();
    },
    
    clearCanvas() {
      this.chartData = [];
      const canvas = this.$refs.scatterCanvas;
      const ctx = canvas.getContext('2d');
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      this.drawAxesAndGrid(ctx, canvas);
    }
  }
}
</script>

<style scoped>
.scatter-chart-container {
  padding: 20px;
  text-align: center;
  max-width: 1000px;
  margin: 0 auto;
}

.back-button {
  margin-bottom: 20px;
  text-align: left;
}

.btn-back {
  color: #666;
  text-decoration: none;
  font-size: 16px;
}

.btn-back:hover {
  color: #333;
}

h1 {
  color: #2c3e50;
  margin-bottom: 30px;
}

.chart-canvas {
  border: 2px solid #ddd;
  border-radius: 8px;
  margin: 20px 0;
  background: white;
  box-shadow: 0 2px 10px rgba(0,0,0,0.1);
  cursor: crosshair;
}

.controls {
  margin: 30px 0;
}

.btn {
  margin: 0 8px 8px 0;
  padding: 12px 20px;
  background: #36A2EB;
  color: white;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-size: 14px;
  font-weight: bold;
  transition: background 0.3s ease;
}

.btn:hover {
  background: #2a8bc9;
}

.btn.clear {
  background: #f44336;
}

.btn.clear:hover {
  background: #d32f2f;
}

.data-controls {
  margin: 30px 0;
  padding: 20px;
  background: #f8f9fa;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-wrap: wrap;
  gap: 15px;
}

.input-group {
  display: flex;
  align-items: center;
  gap: 8px;
}

.input-group label {
  font-weight: bold;
  color: #333;
}

.input-group input, .input-group select {
  padding: 8px 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 14px;
}

.info {
  margin: 30px 0;
  padding: 20px;
  background: #e8f4fd;
  border-radius: 8px;
  text-align: left;
}

.info ul {
  margin: 10px 0;
  padding-left: 20px;
}

.data-display {
  margin-top: 30px;
  padding: 20px;
  background: #f5f5f5;
  border-radius: 8px;
  text-align: left;
}

.data-display h3 {
  margin-top: 0;
  color: #333;
  text-align: center;
}

.data-list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 10px;
}

.data-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 15px;
  background: white;
  border-radius: 6px;
  box-shadow: 0 1px 3px rgba(0,0,0,0.1);
}

.color-indicator {
  width: 15px;
  height: 15px;
  border-radius: 50%;
  border: 1px solid #ddd;
}

.btn-remove {
  background: #ff4444;
  color: white;
  border: none;
  border-radius: 50%;
  width: 20px;
  height: 20px;
  cursor: pointer;
  font-size: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.btn-remove:hover {
  background: #cc0000;
}
</style>
