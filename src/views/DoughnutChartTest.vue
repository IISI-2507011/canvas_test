<template>
  <div class="doughnut-chart-container">
    <h1>Canvas 甜甜圈圖測試</h1>
    <div class="back-button">
      <router-link to="/" class="btn-back">← 返回首頁</router-link>
    </div>
    
    <canvas 
      ref="doughnutCanvas" 
      width="700" 
      height="700"
      class="chart-canvas"
      @mousemove="onMouseMove"
      @mouseup="onMouseUp"
      @mouseleave="onMouseLeave"
      @click="onMouseClick"
      @mousedown="onMouseDown"
    ></canvas>
    
    <div class="controls">
      <button @click="drawDoughnutChart" class="btn">繪製甜甜圈圖</button>
      <button @click="addRandomSlice" class="btn">增加隨機切片</button>
      <button @click="toggleAnimation" class="btn">{{ isAnimated ? '關閉' : '開啟' }}動畫</button>
      <button @click="toggleInteractive" class="btn">{{ isInteractive ? '關閉' : '開啟' }}互動</button>
      <button @click="clearCanvas" class="btn clear">清除畫布</button>
    </div>
    
    <div class="drag-info">
      <p><strong>拖拉功能：</strong>開啟互動模式後，點擊並拖拉甜甜圈切片來調整其大小！拖拉方向：靠近中心=數值減少，遠離中心=數值增加</p>
    </div>
    
    <div class="size-controls">
      <div class="input-group">
        <label>內圈半徑:</label>
        <input v-model.number="innerRadiusRatio" type="range" min="0.2" max="0.8" step="0.1" @input="drawDoughnutChart">
        <span>{{ (innerRadiusRatio * 100).toFixed(0) }}%</span>
      </div>
      <div class="input-group">
        <label>切片間隙:</label>
        <input v-model.number="gapAngle" type="range" min="0" max="0.1" step="0.01" @input="drawDoughnutChart">
        <span>{{ (gapAngle * 180 / Math.PI).toFixed(1) }}°</span>
      </div>
    </div>
    
    <div class="data-controls">
      <div class="input-group">
        <label>標籤:</label>
        <input v-model="newLabel" type="text" placeholder="輸入標籤">
      </div>
      <div class="input-group">
        <label>數值:</label>
        <input v-model.number="newValue" type="number" placeholder="輸入數值">
      </div>
      <div class="input-group">
        <label>顏色:</label>
        <input v-model="newColor" type="color">
      </div>
      <button @click="addCustomSlice" class="btn">新增自定義切片</button>
    </div>
    
    <div class="center-info" v-if="chartData.length > 0">
      <h3>中心信息</h3>
      <div class="info-display">
        <div class="total-info">
          <span class="label">總計:</span>
          <span class="value">{{ totalValue }}</span>
        </div>
        <div class="hover-info" v-if="hoveredSlice">
          <span class="label">{{ hoveredSlice.label }}:</span>
          <span class="value">{{ hoveredSlice.value }} ({{ getPercentage(hoveredSlice.value) }}%)</span>
        </div>
      </div>
    </div>
    
    <div class="legend">
      <h3>詳細數據</h3>
      <div class="legend-items">
        <div 
          v-for="(item, index) in chartData" 
          :key="index" 
          class="legend-item"
          :class="{ 'highlighted': hoveredSliceIndex === index }"
          @mouseenter="hoveredSliceIndex = index"
          @mouseleave="hoveredSliceIndex = null"
        >
          <div class="color-box" :style="{ backgroundColor: item.color }"></div>
          <div class="item-info">
            <div class="item-header">
              <span class="label">{{ item.label }}</span>
              <button @click="removeSlice(index)" class="btn-remove">×</button>
            </div>
            <div class="item-stats">
              <span class="value">數值: {{ item.value }}</span>
              <span class="percentage">比例: {{ getPercentage(item.value) }}%</span>
              <div class="progress-bar">
                <div 
                  class="progress-fill" 
                  :style="{ 
                    width: getPercentage(item.value) + '%',
                    backgroundColor: item.color 
                  }"
                ></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'DoughnutChartTest',
  data() {
    return {
      chartData: [
        { label: '產品A', value: 35, color: '#FF6384' },
        { label: '產品B', value: 25, color: '#36A2EB' },
        { label: '產品C', value: 20, color: '#FFCE56' },
        { label: '產品D', value: 15, color: '#4BC0C0' },
        { label: '產品E', value: 5, color: '#9966FF' }
      ],
      newLabel: '',
      newValue: 0,
      newColor: '#FF6384',
      innerRadiusRatio: 0.5,
      gapAngle: 0.02,
      isAnimated: false,
      isInteractive: true,
      hoveredSlice: null,
      hoveredSliceIndex: null,
      animationFrame: null,
      mouseX: 0,
      mouseY: 0,
      isDragging: false,
      dragIndex: -1,
      dragStartDistance: 0,
      dragStartValue: 0,
      isDragging: false,
      dragIndex: -1,
      dragStartDistance: 0,
      dragStartValue: 0
    }
  },
  computed: {
    totalValue() {
      return this.chartData.reduce((sum, item) => sum + item.value, 0);
    }
  },
  mounted() {
    this.drawDoughnutChart();
  },
  beforeUnmount() {
    if (this.animationFrame) {
      cancelAnimationFrame(this.animationFrame);
    }
  },
  methods: {
    drawDoughnutChart(animationProgress = 1) {
      const canvas = this.$refs.doughnutCanvas;
      const ctx = canvas.getContext('2d');
      
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      if (this.chartData.length === 0 || this.totalValue === 0) return;
      
      const centerX = canvas.width / 2;
      const centerY = canvas.height / 2;
      const outerRadius = Math.min(centerX, centerY) - 50;
      const innerRadius = outerRadius * this.innerRadiusRatio;
      
      let currentAngle = -Math.PI / 2;
      
      // 繪製陰影
      this.drawShadow(ctx, centerX + 5, centerY + 5, outerRadius, innerRadius, animationProgress);
      
      // 繪製主要甜甜圈圖
      this.chartData.forEach((item, index) => {
        const sliceAngle = (item.value / this.totalValue) * 2 * Math.PI * animationProgress;
        const isHovered = this.isInteractive && (this.hoveredSliceIndex === index);
        const currentOuterRadius = isHovered ? outerRadius + 10 : outerRadius;
        
        // 計算起始和結束角度（加入間隙）
        const startAngle = currentAngle + this.gapAngle / 2;
        const endAngle = currentAngle + sliceAngle - this.gapAngle / 2;
        
        // 繪製外圈
        ctx.beginPath();
        ctx.arc(centerX, centerY, currentOuterRadius, startAngle, endAngle);
        ctx.arc(centerX, centerY, innerRadius, endAngle, startAngle, true);
        ctx.closePath();
        
        // 漸層效果
        const gradient = ctx.createRadialGradient(centerX, centerY, innerRadius, centerX, centerY, currentOuterRadius);
        gradient.addColorStop(0, this.lightenColor(item.color, 0.3));
        gradient.addColorStop(1, item.color);
        
        ctx.fillStyle = gradient;
        ctx.fill();
        
        // 邊框
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 3;
        ctx.stroke();
        
        // 繪製標籤和數值
        if (sliceAngle > 0.1) { // 只有夠大的切片才顯示標籤
          const labelAngle = (startAngle + endAngle) / 2;
          const labelRadius = (currentOuterRadius + innerRadius) / 2;
          const labelX = centerX + Math.cos(labelAngle) * labelRadius;
          const labelY = centerY + Math.sin(labelAngle) * labelRadius;
          
          // 標籤背景
          const textWidth = ctx.measureText(item.label).width;
          ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
          ctx.fillRect(labelX - textWidth/2 - 5, labelY - 15, textWidth + 10, 25);
          
          // 標籤文字
          ctx.fillStyle = '#333';
          ctx.font = 'bold 12px Arial';
          ctx.textAlign = 'center';
          ctx.fillText(item.label, labelX, labelY - 2);
          
          // 百分比
          ctx.font = '10px Arial';
          ctx.fillText(`${this.getPercentage(item.value)}%`, labelX, labelY + 10);
        }
        
        currentAngle += sliceAngle;
      });
      
      // 繪製中心圓圈
      this.drawCenterCircle(ctx, centerX, centerY, innerRadius);
      
      // 繪製中心文字
      this.drawCenterText(ctx, centerX, centerY);
    },
    
    drawShadow(ctx, centerX, centerY, outerRadius, innerRadius, animationProgress) {
      let currentAngle = -Math.PI / 2;
      
      this.chartData.forEach(item => {
        const sliceAngle = (item.value / this.totalValue) * 2 * Math.PI * animationProgress;
        const startAngle = currentAngle + this.gapAngle / 2;
        const endAngle = currentAngle + sliceAngle - this.gapAngle / 2;
        
        ctx.beginPath();
        ctx.arc(centerX, centerY, outerRadius, startAngle, endAngle);
        ctx.arc(centerX, centerY, innerRadius, endAngle, startAngle, true);
        ctx.closePath();
        
        ctx.fillStyle = 'rgba(0, 0, 0, 0.1)';
        ctx.fill();
        
        currentAngle += sliceAngle;
      });
    },
    
    drawCenterCircle(ctx, centerX, centerY, innerRadius) {
      // 內圈背景
      ctx.beginPath();
      ctx.arc(centerX, centerY, innerRadius, 0, 2 * Math.PI);
      
      const gradient = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, innerRadius);
      gradient.addColorStop(0, '#ffffff');
      gradient.addColorStop(1, '#f8f9fa');
      
      ctx.fillStyle = gradient;
      ctx.fill();
      
      // 內圈邊框
      ctx.strokeStyle = '#ddd';
      ctx.lineWidth = 2;
      ctx.stroke();
    },
    
    drawCenterText(ctx, centerX, centerY) {
      ctx.fillStyle = '#333';
      ctx.textAlign = 'center';
      
      // 總計標題
      ctx.font = 'bold 18px Arial';
      ctx.fillText('總計', centerX, centerY - 15);
      
      // 總計數值
      ctx.font = 'bold 24px Arial';
      ctx.fillStyle = '#2c3e50';
      ctx.fillText(this.totalValue, centerX, centerY + 10);
      
      // 如果有懸停的切片，顯示其信息
      if (this.hoveredSlice) {
        ctx.font = '12px Arial';
        ctx.fillStyle = '#666';
        ctx.fillText(this.hoveredSlice.label, centerX, centerY + 30);
        ctx.fillText(`${this.hoveredSlice.value} (${this.getPercentage(this.hoveredSlice.value)}%)`, centerX, centerY + 45);
      }
    },
    
    lightenColor(color, amount) {
      const hex = color.replace('#', '');
      const r = Math.min(255, parseInt(hex.substr(0, 2), 16) + Math.floor(255 * amount));
      const g = Math.min(255, parseInt(hex.substr(2, 2), 16) + Math.floor(255 * amount));
      const b = Math.min(255, parseInt(hex.substr(4, 2), 16) + Math.floor(255 * amount));
      
      return `rgb(${r}, ${g}, ${b})`;
    },
    
    getPercentage(value) {
      return Math.round((value / this.totalValue) * 100);
    },
    
    onMouseMove(event) {
      if (!this.isInteractive && !this.isDragging) return;
      
      const canvas = this.$refs.doughnutCanvas;
      const rect = canvas.getBoundingClientRect();
      this.mouseX = event.clientX - rect.left;
      this.mouseY = event.clientY - rect.top;
      
      const centerX = canvas.width / 2;
      const centerY = canvas.height / 2;
      const outerRadius = Math.min(centerX, centerY) - 50;
      const innerRadius = outerRadius * this.innerRadiusRatio;
      
      const distance = Math.sqrt((this.mouseX - centerX) ** 2 + (this.mouseY - centerY) ** 2);
      
      if (this.isDragging && this.dragIndex !== -1) {
        // 根據滑鼠距離調整數值
        const normalizedDistance = Math.max(0.1, Math.min(1.5, distance / this.dragStartDistance));
        const newValue = Math.max(1, Math.round(this.dragStartValue * normalizedDistance));
        
        this.chartData[this.dragIndex].value = newValue;
        this.drawDoughnutChart();
        return;
      }
      
      if (distance >= innerRadius && distance <= outerRadius) {
        const angle = Math.atan2(this.mouseY - centerY, this.mouseX - centerX);
        const normalizedAngle = (angle + Math.PI / 2 + 2 * Math.PI) % (2 * Math.PI);
        
        let currentAngle = 0;
        let foundSlice = null;
        let foundIndex = -1;
        
        this.chartData.forEach((item, index) => {
          const sliceAngle = (item.value / this.totalValue) * 2 * Math.PI;
          if (normalizedAngle >= currentAngle && normalizedAngle < currentAngle + sliceAngle) {
            foundSlice = item;
            foundIndex = index;
          }
          currentAngle += sliceAngle;
        });
        
        this.hoveredSlice = foundSlice;
        this.hoveredSliceIndex = foundIndex;
      } else {
        this.hoveredSlice = null;
        this.hoveredSliceIndex = null;
      }
      
      this.drawDoughnutChart();
    },
    
    onMouseDown(event) {
      if (!this.isInteractive) return;
      
      const canvas = this.$refs.doughnutCanvas;
      const rect = canvas.getBoundingClientRect();
      this.mouseX = event.clientX - rect.left;
      this.mouseY = event.clientY - rect.top;
      
      const centerX = canvas.width / 2;
      const centerY = canvas.height / 2;
      const outerRadius = Math.min(centerX, centerY) - 50;
      const innerRadius = outerRadius * this.innerRadiusRatio;
      
      const distance = Math.sqrt((this.mouseX - centerX) ** 2 + (this.mouseY - centerY) ** 2);
      
      if (distance >= innerRadius && distance <= outerRadius && this.hoveredSliceIndex !== null) {
        this.isDragging = true;
        this.dragIndex = this.hoveredSliceIndex;
        this.dragStartDistance = distance;
        this.dragStartValue = this.chartData[this.dragIndex].value;
        canvas.style.cursor = 'grabbing';
      }
    },
    
    onMouseUp() {
      this.isDragging = false;
      this.dragIndex = -1;
      const canvas = this.$refs.doughnutCanvas;
      canvas.style.cursor = 'pointer';
    },
    
    onMouseLeave() {
      this.isDragging = false;
      this.dragIndex = -1;
      this.hoveredSlice = null;
      this.hoveredSliceIndex = null;
      const canvas = this.$refs.doughnutCanvas;
      canvas.style.cursor = 'pointer';
      this.drawDoughnutChart();
    },
    
    onMouseClick(event) {
      if (this.hoveredSlice && this.isInteractive) {
        // 可以在這裡添加點擊事件處理
        // console.log('點擊了:', this.hoveredSlice.label);
      }
    },
    
    addRandomSlice() {
      const colors = ['#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0', '#9966FF', '#FF9F40', '#C9CBCF', '#4CAF50', '#FFC107', '#E91E63'];
      const labels = ['產品F', '產品G', '產品H', '產品I', '產品J', '服務A', '服務B', '服務C', '其他', '新項目'];
      const usedLabels = this.chartData.map(item => item.label);
      const availableLabels = labels.filter(label => !usedLabels.includes(label));
      
      if (availableLabels.length > 0) {
        const randomLabel = availableLabels[Math.floor(Math.random() * availableLabels.length)];
        const randomValue = Math.floor(Math.random() * 25) + 5;
        const randomColor = colors[Math.floor(Math.random() * colors.length)];
        
        this.chartData.push({
          label: randomLabel,
          value: randomValue,
          color: randomColor
        });
        
        if (this.isAnimated) {
          this.animateChart();
        } else {
          this.drawDoughnutChart();
        }
      }
    },
    
    addCustomSlice() {
      if (this.newLabel && this.newValue > 0) {
        this.chartData.push({
          label: this.newLabel,
          value: this.newValue,
          color: this.newColor
        });
        
        this.newLabel = '';
        this.newValue = 0;
        this.newColor = '#FF6384';
        
        if (this.isAnimated) {
          this.animateChart();
        } else {
          this.drawDoughnutChart();
        }
      }
    },
    
    removeSlice(index) {
      this.chartData.splice(index, 1);
      this.hoveredSlice = null;
      this.hoveredSliceIndex = null;
      this.drawDoughnutChart();
    },
    
    toggleAnimation() {
      this.isAnimated = !this.isAnimated;
      if (this.isAnimated) {
        this.animateChart();
      } else {
        this.drawDoughnutChart();
      }
    },
    
    toggleInteractive() {
      this.isInteractive = !this.isInteractive;
      if (!this.isInteractive) {
        this.hoveredSlice = null;
        this.hoveredSliceIndex = null;
        this.drawDoughnutChart();
      }
    },
    
    animateChart() {
      if (!this.isAnimated) {
        this.drawDoughnutChart();
        return;
      }
      
      let startTime = null;
      const duration = 1500;
      
      const animate = (currentTime) => {
        if (!startTime) startTime = currentTime;
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        
        // 使用緩動函數
        const easeOutQuart = (t) => 1 - Math.pow(1 - t, 4);
        
        this.drawDoughnutChart(easeOutQuart(progress));
        
        if (progress < 1) {
          this.animationFrame = requestAnimationFrame(animate);
        }
      };
      
      this.animationFrame = requestAnimationFrame(animate);
    },
    
    clearCanvas() {
      this.chartData = [];
      this.hoveredSlice = null;
      this.hoveredSliceIndex = null;
      const canvas = this.$refs.doughnutCanvas;
      const ctx = canvas.getContext('2d');
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  }
}
</script>

<style scoped>
.doughnut-chart-container {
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
  cursor: pointer;
}

.controls {
  margin: 30px 0;
}

.btn {
  margin: 0 8px 8px 0;
  padding: 12px 20px;
  background: #4BC0C0;
  color: white;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-size: 14px;
  font-weight: bold;
  transition: background 0.3s ease;
}

.btn:hover {
  background: #3aa8a8;
}

.btn.clear {
  background: #f44336;
}

.btn.clear:hover {
  background: #d32f2f;
}

.size-controls {
  margin: 30px 0;
  padding: 20px;
  background: #e8f8f8;
  border-radius: 8px;
  display: flex;
  justify-content: center;
  gap: 30px;
  flex-wrap: wrap;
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
  min-width: 80px;
}

.input-group input, .input-group select {
  padding: 8px 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 14px;
}

.center-info {
  margin: 30px 0;
  padding: 20px;
  background: #f0f8ff;
  border-radius: 8px;
}

.center-info h3 {
  margin-top: 0;
  color: #333;
}

.info-display {
  display: flex;
  justify-content: center;
  gap: 30px;
  flex-wrap: wrap;
}

.total-info, .hover-info {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 20px;
  background: white;
  border-radius: 6px;
  box-shadow: 0 1px 3px rgba(0,0,0,0.1);
}

.label {
  font-weight: bold;
  color: #666;
}

.value {
  font-size: 18px;
  font-weight: bold;
  color: #2c3e50;
}

.legend {
  margin-top: 30px;
  padding: 20px;
  background: #f5f5f5;
  border-radius: 8px;
  text-align: left;
}

.legend h3 {
  margin-top: 0;
  color: #333;
  text-align: center;
}

.legend-items {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
  gap: 15px;
}

.legend-item {
  display: flex;
  align-items: center;
  gap: 15px;
  padding: 15px;
  background: white;
  border-radius: 6px;
  box-shadow: 0 1px 3px rgba(0,0,0,0.1);
  transition: transform 0.2s ease, box-shadow 0.2s ease;
  cursor: pointer;
}

.legend-item:hover,
.legend-item.highlighted {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0,0,0,0.15);
}

.color-box {
  width: 20px;
  height: 20px;
  border-radius: 4px;
  border: 1px solid #ddd;
}

.item-info {
  flex: 1;
}

.item-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.item-header .label {
  font-size: 16px;
  color: #333;
}

.item-stats {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.item-stats .value,
.item-stats .percentage {
  font-size: 12px;
  color: #666;
}

.progress-bar {
  width: 100%;
  height: 6px;
  background: #e0e0e0;
  border-radius: 3px;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  transition: width 0.3s ease;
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

.drag-info {
  margin: 20px 0;
  padding: 15px;
  background: #e8f8f8;
  border-radius: 8px;
  text-align: left;
}

.drag-info p {
  margin: 0;
  color: #2c3e50;
  font-size: 14px;
}
</style>
