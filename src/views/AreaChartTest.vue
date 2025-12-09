<template>
  <div class="area-chart-container">
    <h1>Canvas 面積圖測試</h1>
    <div class="back-button">
      <router-link to="/" class="btn-back">← 返回首頁</router-link>
    </div>
    
    <canvas 
      ref="areaCanvas" 
      width="900" 
      height="500"
      class="chart-canvas"
      @mousedown="onMouseDown"
      @mousemove="onMouseMove"
      @mouseup="onMouseUp"
      @mouseleave="onMouseLeave"
    ></canvas>

    
    <div class="controls">
      <button @click="drawAreaChart" class="btn">繪製面積圖</button>
      <button @click="addRandomSeries" class="btn">新增隨機數據系列</button>
      <button @click="toggleStacked" class="btn">{{ isStacked ? '取消' : '啟用' }}堆疊模式</button>
      <button @click="toggleAnimation" class="btn">{{ showAnimation ? '關閉' : '開啟' }}動畫</button>
      <button @click="toggleFill" class="btn">{{ showFill ? '隱藏' : '顯示' }}填充</button>
      <button @click="clearCanvas" class="btn clear">清除畫布</button>
    </div>
    
    <div class="data-controls">
      <div class="series-controls">
        <h3>數據系列設定</h3>
        <div class="input-group">
          <label>系列名稱:</label>
          <input v-model="newSeriesName" type="text" placeholder="輸入系列名稱">
        </div>
        <div class="input-group">
          <label>顏色:</label>
          <input v-model="newSeriesColor" type="color">
        </div>
        <button @click="addCustomSeries" class="btn">新增系列</button>
      </div>
      
      <div class="legend">
        <h3>圖例</h3>
        <div class="legend-items">
          <div v-for="(series, index) in dataSeries" :key="index" class="legend-item">
            <div class="color-box" :style="{ backgroundColor: series.color }"></div>
            <span class="label">{{ series.label }}</span>
            <div class="stats">
              <span>最大值: {{ Math.max(...series.data) }}</span>
              <span>平均值: {{ getAverage(series.data).toFixed(1) }}</span>
            </div>
            <button @click="removeSeries(index)" class="btn-remove" :disabled="dataSeries.length <= 1">×</button>
          </div>
        </div>
      </div>
    </div>
    
    <div class="info">
      <p><strong>面積圖說明：</strong></p>
      <ul>
        <li>顯示數據隨時間變化的趨勢和總量</li>
        <li>支援多個數據系列同時顯示</li>
        <li>堆疊模式可以顯示各部分對總體的貢獻</li>
        <li>填充區域可以直觀地比較不同系列的大小</li>
        <li>時間軸: 12個月的數據展示</li>
      </ul>
    </div>
  </div>
</template>

<script>
export default {
  name: 'AreaChartTest',
  data() {
    return {
      dataSeries: [
        {
          label: '銷售額',
          data: [120, 190, 300, 500, 200, 300, 450, 380, 420, 520, 480, 600],
          color: '#FF6384'
        },
        {
          label: '利潤',
          data: [80, 120, 180, 280, 120, 180, 250, 200, 220, 280, 260, 320],
          color: '#36A2EB'
        },
        {
          label: '成本',
          data: [40, 70, 120, 220, 80, 120, 200, 180, 200, 240, 220, 280],
          color: '#FFCE56'
        }
      ],
      months: ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'],
      newSeriesName: '',
      newSeriesColor: '#4BC0C0',
      isStacked: false,
      showAnimation: true,
      showFill: true,
      animationProgress: 0,
      isDragging: false,
      dragIndex: -1,
      dragSeriesIndex: -1
    }
  },
  mounted() {
    this.drawAreaChart();
  },
  methods: {
    drawAreaChart() {
      if (this.showAnimation) {
        this.animateChart();
      } else {
        this.renderChart(1);
      }
    },
    
    animateChart() {
      let startTime = null;
      const duration = 2000;
      
      const animate = (currentTime) => {
        if (!startTime) startTime = currentTime;
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        
        const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
        this.renderChart(easeOutCubic(progress));
        
        if (progress < 1) {
          requestAnimationFrame(animate);
        }
      };
      
      requestAnimationFrame(animate);
    },
    
    renderChart(progress = 1) {
      const canvas = this.$refs.areaCanvas;
      const ctx = canvas.getContext('2d');
      
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      const padding = 80;
      const chartWidth = canvas.width - padding * 2;
      const chartHeight = canvas.height - padding * 2;
      
      // 繪製背景和網格
      this.drawBackground(ctx, padding, chartWidth, chartHeight);
      
      if (this.dataSeries.length === 0) return;
      
      // 計算最大值
      const maxValue = this.getMaxValue();
      
      // 繪製面積圖
      if (this.isStacked) {
        this.drawStackedAreas(ctx, padding, chartWidth, chartHeight, maxValue, progress);
      } else {
        this.drawOverlappingAreas(ctx, padding, chartWidth, chartHeight, maxValue, progress);
      }
      
      // 繪製軸線和標籤
      this.drawAxes(ctx, padding, chartWidth, chartHeight, maxValue);
    },
    
    drawBackground(ctx, padding, chartWidth, chartHeight) {
      // 繪製背景
      ctx.fillStyle = '#fafafa';
      ctx.fillRect(padding, padding, chartWidth, chartHeight);
      
      // 繪製網格線
      ctx.strokeStyle = '#e0e0e0';
      ctx.lineWidth = 1;
      
      // 垂直網格線
      for (let i = 0; i <= 12; i++) {
        const x = padding + (i / 12) * chartWidth;
        ctx.beginPath();
        ctx.moveTo(x, padding);
        ctx.lineTo(x, padding + chartHeight);
        ctx.stroke();
      }
      
      // 水平網格線
      for (let i = 0; i <= 5; i++) {
        const y = padding + (i / 5) * chartHeight;
        ctx.beginPath();
        ctx.moveTo(padding, y);
        ctx.lineTo(padding + chartWidth, y);
        ctx.stroke();
      }
    },
    
    drawStackedAreas(ctx, padding, chartWidth, chartHeight, maxValue, progress) {
      const points = [];
      const seriesCount = this.dataSeries.length;
      
      // 計算堆疊的點位置
      for (let monthIndex = 0; monthIndex < 12; monthIndex++) {
        let stackedValue = 0;
        points[monthIndex] = [];
        
        for (let seriesIndex = 0; seriesIndex < seriesCount; seriesIndex++) {
          const series = this.dataSeries[seriesIndex];
          const value = series.data[monthIndex] * progress;
          stackedValue += value;
          
          const x = padding + (monthIndex / 11) * chartWidth;
          const y = padding + chartHeight - (stackedValue / maxValue) * chartHeight;
          
          points[monthIndex].push({ x, y, value: stackedValue });
        }
      }
      
      // 繪製堆疊面積
      for (let seriesIndex = seriesCount - 1; seriesIndex >= 0; seriesIndex--) {
        const series = this.dataSeries[seriesIndex];
        
        ctx.beginPath();
        
        // 繪製上邊界
        for (let monthIndex = 0; monthIndex < 12; monthIndex++) {
          const point = points[monthIndex][seriesIndex];
          if (monthIndex === 0) {
            ctx.moveTo(point.x, point.y);
          } else {
            ctx.lineTo(point.x, point.y);
          }
        }
        
        // 繪製下邊界
        for (let monthIndex = 11; monthIndex >= 0; monthIndex--) {
          const point = seriesIndex === 0 ? 
            { x: points[monthIndex][0].x, y: padding + chartHeight } :
            points[monthIndex][seriesIndex - 1];
          ctx.lineTo(point.x, point.y);
        }
        
        ctx.closePath();
        
        if (this.showFill) {
          ctx.fillStyle = series.color + '80';
          ctx.fill();
        }
        
        ctx.strokeStyle = series.color;
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    },
    
    drawOverlappingAreas(ctx, padding, chartWidth, chartHeight, maxValue, progress) {
      this.dataSeries.forEach((series, seriesIndex) => {
        ctx.beginPath();
        
        // 繪製面積的上邊界
        series.data.forEach((value, monthIndex) => {
          const adjustedValue = value * progress;
          const x = padding + (monthIndex / 11) * chartWidth;
          const y = padding + chartHeight - (adjustedValue / maxValue) * chartHeight;
          
          if (monthIndex === 0) {
            ctx.moveTo(x, y);
          } else {
            ctx.lineTo(x, y);
          }
        });
        
        // 連接到底部
        ctx.lineTo(padding + chartWidth, padding + chartHeight);
        ctx.lineTo(padding, padding + chartHeight);
        ctx.closePath();
        
        if (this.showFill) {
          ctx.fillStyle = series.color + '60';
          ctx.fill();
        }
        
        // 繪製邊界線
        ctx.beginPath();
        series.data.forEach((value, monthIndex) => {
          const adjustedValue = value * progress;
          const x = padding + (monthIndex / 11) * chartWidth;
          const y = padding + chartHeight - (adjustedValue / maxValue) * chartHeight;
          
          if (monthIndex === 0) {
            ctx.moveTo(x, y);
          } else {
            ctx.lineTo(x, y);
          }
        });
        
        ctx.strokeStyle = series.color;
        ctx.lineWidth = 3;
        ctx.stroke();
        
        // 繪製數據點
        series.data.forEach((value, monthIndex) => {
          const adjustedValue = value * progress;
          const x = padding + (monthIndex / 11) * chartWidth;
          const y = padding + chartHeight - (adjustedValue / maxValue) * chartHeight;
          
          ctx.beginPath();
          ctx.arc(x, y, 6, 0, 2 * Math.PI);
          ctx.fillStyle = series.color;
          ctx.fill();
          ctx.strokeStyle = '#fff';
          ctx.lineWidth = 2;
          ctx.stroke();
          
          // 如果正在拖拉這個點，給它特殊的視覺效果
          if (this.isDragging && this.dragSeriesIndex === seriesIndex && this.dragIndex === monthIndex) {
            ctx.beginPath();
            ctx.arc(x, y, 10, 0, 2 * Math.PI);
            ctx.strokeStyle = '#00FF00';
            ctx.lineWidth = 4;
            ctx.stroke();
            
            // 顯示數值
            ctx.fillStyle = '#333';
            ctx.font = 'bold 14px Arial';
            ctx.textAlign = 'center';
            ctx.fillText(Math.round(value), x, y - 15);
          }
        });
      });
    },
    
    drawAxes(ctx, padding, chartWidth, chartHeight, maxValue) {
      // 繪製座標軸
      ctx.strokeStyle = '#333';
      ctx.lineWidth = 2;
      
      // Y軸
      ctx.beginPath();
      ctx.moveTo(padding, padding);
      ctx.lineTo(padding, padding + chartHeight);
      ctx.stroke();
      
      // X軸
      ctx.beginPath();
      ctx.moveTo(padding, padding + chartHeight);
      ctx.lineTo(padding + chartWidth, padding + chartHeight);
      ctx.stroke();
      
      // 繪製標籤
      ctx.fillStyle = '#333';
      ctx.font = '12px Arial';
      
      // X軸標籤 (月份)
      ctx.textAlign = 'center';
      this.months.forEach((month, index) => {
        const x = padding + (index / 11) * chartWidth;
        ctx.fillText(month, x, padding + chartHeight + 20);
      });
      
      // Y軸標籤 (數值)
      ctx.textAlign = 'right';
      for (let i = 0; i <= 5; i++) {
        const value = (maxValue / 5) * (5 - i);
        const y = padding + (i / 5) * chartHeight;
        ctx.fillText(Math.round(value), padding - 10, y + 4);
      }
      
      // 繪製標題
      ctx.textAlign = 'center';
      ctx.font = 'bold 16px Arial';
      ctx.fillText('月度數據趨勢', padding + chartWidth / 2, 30);
    },
    
    getMaxValue() {
      if (this.isStacked) {
        let maxStacked = 0;
        for (let i = 0; i < 12; i++) {
          let stackedValue = 0;
          this.dataSeries.forEach(series => {
            stackedValue += series.data[i];
          });
          maxStacked = Math.max(maxStacked, stackedValue);
        }
        return maxStacked * 1.1;
      } else {
        let maxValue = 0;
        this.dataSeries.forEach(series => {
          maxValue = Math.max(maxValue, Math.max(...series.data));
        });
        return maxValue * 1.1;
      }
    },
    
    addRandomSeries() {
      const colors = ['#4BC0C0', '#9966FF', '#FF9F40', '#E74C3C', '#8E44AD', '#F39C12', '#2ECC71', '#34495E'];
      const usedColors = this.dataSeries.map(s => s.color);
      const availableColors = colors.filter(c => !usedColors.includes(c));
      
      const names = ['廣告收入', '會員費', '商品銷售', '服務費', '授權費', '佣金', '投資收益', '其他收入'];
      const usedNames = this.dataSeries.map(s => s.label);
      const availableNames = names.filter(n => !usedNames.includes(n));
      
      if (availableColors.length > 0) {
        const randomData = Array.from({ length: 12 }, () => Math.floor(Math.random() * 400) + 50);
        const name = availableNames.length > 0 ? 
          availableNames[Math.floor(Math.random() * availableNames.length)] : 
          `系列${this.dataSeries.length + 1}`;
        
        this.dataSeries.push({
          label: name,
          data: randomData,
          color: availableColors[0]
        });
        
        this.drawAreaChart();
      }
    },
    
    addCustomSeries() {
      if (this.newSeriesName.trim()) {
        const randomData = Array.from({ length: 12 }, () => Math.floor(Math.random() * 400) + 50);
        
        this.dataSeries.push({
          label: this.newSeriesName.trim(),
          data: randomData,
          color: this.newSeriesColor
        });
        
        this.newSeriesName = '';
        this.newSeriesColor = '#4BC0C0';
        this.drawAreaChart();
      }
    },
    
    removeSeries(index) {
      if (this.dataSeries.length > 1) {
        this.dataSeries.splice(index, 1);
        this.drawAreaChart();
      }
    },
    
    toggleStacked() {
      this.isStacked = !this.isStacked;
      this.drawAreaChart();
    },
    
    toggleAnimation() {
      this.showAnimation = !this.showAnimation;
    },
    
    toggleFill() {
      this.showFill = !this.showFill;
      this.drawAreaChart();
    },
    
    getAverage(data) {
      return data.reduce((sum, value) => sum + value, 0) / data.length;
    },
    
    onMouseDown(event) {
      const canvas = this.$refs.areaCanvas;
      const rect = canvas.getBoundingClientRect();
      const mouseX = event.clientX - rect.left;
      const mouseY = event.clientY - rect.top;
      
      const padding = 60;
      const chartWidth = canvas.width - padding * 2;
      const chartHeight = canvas.height - padding * 2;
      const maxValue = Math.max(...this.dataSeries.flatMap(s => s.data));
      
      // 檢查是否點擊到某個數據點
      for (let seriesIndex = 0; seriesIndex < this.dataSeries.length; seriesIndex++) {
        const series = this.dataSeries[seriesIndex];
        for (let monthIndex = 0; monthIndex < series.data.length; monthIndex++) {
          const value = series.data[monthIndex];
          const x = padding + (monthIndex / 11) * chartWidth;
          const y = padding + chartHeight - (value / maxValue) * chartHeight;
          
          const distance = Math.sqrt((mouseX - x) ** 2 + (mouseY - y) ** 2);
          
          if (distance <= 10) {
            this.isDragging = true;
            this.dragSeriesIndex = seriesIndex;
            this.dragIndex = monthIndex;
            canvas.style.cursor = 'grabbing';
            return;
          }
        }
      }
    },
    
    onMouseMove(event) {
      const canvas = this.$refs.areaCanvas;
      const rect = canvas.getBoundingClientRect();
      const mouseX = event.clientX - rect.left;
      const mouseY = event.clientY - rect.top;
      
      if (this.isDragging && this.dragSeriesIndex !== -1 && this.dragIndex !== -1) {
        const padding = 60;
        const chartHeight = canvas.height - padding * 2;
        const maxValue = Math.max(...this.dataSeries.flatMap(s => s.data));
        
        // 計算新的數值
        const newValue = Math.max(0, Math.min(maxValue, (chartHeight - (mouseY - padding)) / chartHeight * maxValue));
        
        // 更新數據
        this.dataSeries[this.dragSeriesIndex].data[this.dragIndex] = Math.round(newValue);
        
        this.drawAreaChart();
      } else {
        // 檢查滑鼠是否在某個數據點上方
        const padding = 60;
        const chartWidth = canvas.width - padding * 2;
        const chartHeight = canvas.height - padding * 2;
        const maxValue = Math.max(...this.dataSeries.flatMap(s => s.data));
        
        let overPoint = false;
        for (let seriesIndex = 0; seriesIndex < this.dataSeries.length; seriesIndex++) {
          const series = this.dataSeries[seriesIndex];
          for (let monthIndex = 0; monthIndex < series.data.length; monthIndex++) {
            const value = series.data[monthIndex];
            const x = padding + (monthIndex / 11) * chartWidth;
            const y = padding + chartHeight - (value / maxValue) * chartHeight;
            
            const distance = Math.sqrt((mouseX - x) ** 2 + (mouseY - y) ** 2);
            
            if (distance <= 10) {
              overPoint = true;
              break;
            }
          }
          if (overPoint) break;
        }
        
        canvas.style.cursor = overPoint ? 'grab' : 'default';
      }
    },
    
    onMouseUp() {
      this.isDragging = false;
      this.dragSeriesIndex = -1;
      this.dragIndex = -1;
      const canvas = this.$refs.areaCanvas;
      canvas.style.cursor = 'default';
    },
    
    onMouseLeave() {
      this.isDragging = false;
      this.dragSeriesIndex = -1;
      this.dragIndex = -1;
      const canvas = this.$refs.areaCanvas;
      canvas.style.cursor = 'default';
    },
    
    clearCanvas() {
      this.dataSeries = [];
      const canvas = this.$refs.areaCanvas;
      const ctx = canvas.getContext('2d');
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  }
}
</script>

<style scoped>
.area-chart-container {
  padding: 20px;
  text-align: center;
  max-width: 1200px;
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
}

.controls {
  margin: 30px 0;
}

.btn {
  margin: 0 8px 8px 0;
  padding: 12px 20px;
  background: #FF6384;
  color: white;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-size: 14px;
  font-weight: bold;
  transition: background 0.3s ease;
}

.btn:hover {
  background: #e55570;
}

.btn.clear {
  background: #f44336;
}

.btn.clear:hover {
  background: #d32f2f;
}

.data-controls {
  margin: 30px 0;
  display: grid;
  grid-template-columns: 1fr 2fr;
  gap: 30px;
}

.series-controls {
  padding: 20px;
  background: #f8f9fa;
  border-radius: 8px;
}

.series-controls h3 {
  margin-top: 0;
  color: #333;
}

.input-group {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 15px;
}

.input-group label {
  font-weight: bold;
  color: #333;
  min-width: 80px;
}

.input-group input {
  padding: 8px 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 14px;
  flex: 1;
}

.legend {
  padding: 20px;
  background: #f5f5f5;
  border-radius: 8px;
}

.legend h3 {
  margin-top: 0;
  color: #333;
}

.legend-items {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.legend-item {
  display: flex;
  align-items: center;
  gap: 15px;
  padding: 10px;
  background: white;
  border-radius: 6px;
  box-shadow: 0 1px 3px rgba(0,0,0,0.1);
}

.color-box {
  width: 20px;
  height: 20px;
  border-radius: 4px;
  border: 1px solid #ddd;
}

.label {
  font-weight: bold;
  color: #333;
  flex: 1;
  text-align: left;
}

.stats {
  display: flex;
  flex-direction: column;
  gap: 2px;
  font-size: 12px;
  color: #666;
}

.btn-remove {
  background: #ff4444;
  color: white;
  border: none;
  border-radius: 50%;
  width: 25px;
  height: 25px;
  cursor: pointer;
  font-size: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.btn-remove:hover {
  background: #cc0000;
}

.btn-remove:disabled {
  background: #ccc;
  cursor: not-allowed;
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

@media (max-width: 768px) {
  .data-controls {
    grid-template-columns: 1fr;
  }
}
</style>
