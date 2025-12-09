<template>
  <div class="bar-chart-container">
    <h1>Canvas 條狀圖測試</h1>
    <div class="back-button">
      <router-link to="/" class="btn-back">← 返回首頁</router-link>
    </div>
    
    <canvas 
      ref="barCanvas" 
      width="800" 
      height="500"
      class="chart-canvas"
      @mousedown="onMouseDown"
      @mousemove="onMouseMove"
      @mouseup="onMouseUp"
      @mouseleave="onMouseLeave"
    ></canvas>
    
    <div class="controls">
      <button @click="drawBarChart" class="btn">繪製條狀圖</button>
      <button @click="addRandomBar" class="btn">增加隨機數據</button>
      <button @click="toggleAnimation" class="btn">{{ isAnimated ? '關閉' : '開啟' }}動畫</button>
      <button @click="clearCanvas" class="btn clear">清除畫布</button>
    </div>
    
    <div class="info">
      <p><strong>拖拉功能：</strong>點擊並上下拖拉任何條狀來調整其數值！</p>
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
      <button @click="addCustomBar" class="btn">新增自定義條狀</button>
    </div>
    
    <div class="data-display">
      <h3>當前數據：</h3>
      <div class="data-list">
        <div v-for="(item, index) in chartData" :key="index" class="data-item">
          <span class="label">{{ item.label }}:</span>
          <span class="value">{{ item.value }}</span>
          <button @click="removeBar(index)" class="btn-remove">×</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'BarChartTest',
  data() {
    return {
      chartData: [
        { label: 'A', value: 120 },
        { label: 'B', value: 190 },
        { label: 'C', value: 80 },
        { label: 'D', value: 150 },
        { label: 'E', value: 200 }
      ],
      newLabel: '',
      newValue: 0,
      isAnimated: false,
      animationFrame: null,
      isDragging: false,
      dragIndex: -1,
      mouseY: 0,
      dragStartY: 0,
      dragStartValue: 0
    }
  },
  mounted() {
    this.drawBarChart();
  },
  beforeUnmount() {
    if (this.animationFrame) {
      cancelAnimationFrame(this.animationFrame);
    }
  },
  methods: {
    drawBarChart(animationProgress = 1) {
      const canvas = this.$refs.barCanvas;
      const ctx = canvas.getContext('2d');
      
      // 清除畫布
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      if (this.chartData.length === 0) return;
      
      const padding = 80;
      const chartWidth = canvas.width - padding * 2;
      const chartHeight = canvas.height - padding * 2;
      const barWidth = chartWidth / this.chartData.length * 0.8;
      const barSpacing = chartWidth / this.chartData.length * 0.2;
      const maxValue = Math.max(...this.chartData.map(d => d.value));
      
      // 繪製座標軸
      this.drawAxes(ctx, canvas, padding);
      
      // 繪製條狀圖
      this.chartData.forEach((item, index) => {
        const x = padding + index * (barWidth + barSpacing) + barSpacing / 2;
        const barHeight = (item.value / maxValue) * chartHeight * animationProgress;
        const y = canvas.height - padding - barHeight;
        
        // 使用漸層色
        const gradient = ctx.createLinearGradient(0, y, 0, y + barHeight);
        const hue = (index * 60) % 360;
        gradient.addColorStop(0, `hsl(${hue}, 70%, 60%)`);
        gradient.addColorStop(1, `hsl(${hue}, 70%, 40%)`);
        
        // 繪製條狀
        ctx.fillStyle = gradient;
        ctx.fillRect(x, y, barWidth, barHeight);
        
        // 繪製邊框
        ctx.strokeStyle = '#333';
        ctx.lineWidth = 2;
        ctx.strokeRect(x, y, barWidth, barHeight);
        
        // 如果正在拖拉這個條狀，給它特殊的視覺效果
        if (this.isDragging && this.dragIndex === index) {
          ctx.strokeStyle = '#00FF00';
          ctx.lineWidth = 4;
          ctx.strokeRect(x - 2, y - 2, barWidth + 4, barHeight + 4);
        }
        
        // 繪製標籤
        ctx.fillStyle = '#333';
        ctx.font = 'bold 14px Arial';
        ctx.textAlign = 'center';
        ctx.fillText(item.label, x + barWidth/2, canvas.height - padding + 20);
        
        // 繪製數值
        if (barHeight > 20) {
          ctx.fillStyle = 'white';
          ctx.font = 'bold 12px Arial';
          ctx.fillText(item.value, x + barWidth/2, y + barHeight/2 + 4);
        } else {
          ctx.fillStyle = '#333';
          ctx.fillText(item.value, x + barWidth/2, y - 10);
        }
      });
    },
    
    drawAxes(ctx, canvas, padding) {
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
      
      // Y軸刻度
      const maxValue = Math.max(...this.chartData.map(d => d.value));
      const stepCount = 5;
      const stepValue = Math.ceil(maxValue / stepCount / 10) * 10;
      
      ctx.fillStyle = '#666';
      ctx.font = '12px Arial';
      ctx.textAlign = 'right';
      
      for (let i = 0; i <= stepCount; i++) {
        const value = i * stepValue;
        const y = canvas.height - padding - (i / stepCount) * (canvas.height - padding * 2);
        
        ctx.fillText(value, padding - 10, y + 4);
        
        // 網格線
        if (i > 0) {
          ctx.strokeStyle = '#e0e0e0';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(padding, y);
          ctx.lineTo(canvas.width - padding, y);
          ctx.stroke();
        }
      }
    },
    
    addRandomBar() {
      const labels = ['F', 'G', 'H', 'I', 'J', 'K', 'L', 'M', 'N', 'O', 'P', 'Q', 'R', 'S', 'T'];
      const usedLabels = this.chartData.map(item => item.label);
      const availableLabels = labels.filter(label => !usedLabels.includes(label));
      
      if (availableLabels.length > 0) {
        const randomLabel = availableLabels[Math.floor(Math.random() * availableLabels.length)];
        const randomValue = Math.floor(Math.random() * 200) + 20;
        
        this.chartData.push({
          label: randomLabel,
          value: randomValue
        });
        
        this.animateChart();
      }
    },
    
    addCustomBar() {
      if (this.newLabel && this.newValue > 0) {
        this.chartData.push({
          label: this.newLabel,
          value: this.newValue
        });
        
        this.newLabel = '';
        this.newValue = 0;
        this.animateChart();
      }
    },
    
    removeBar(index) {
      this.chartData.splice(index, 1);
      this.drawBarChart();
    },
    
    toggleAnimation() {
      this.isAnimated = !this.isAnimated;
      if (this.isAnimated) {
        this.animateChart();
      } else {
        this.drawBarChart();
      }
    },
    
    animateChart() {
      if (!this.isAnimated) {
        this.drawBarChart();
        return;
      }
      
      let startTime = null;
      const duration = 1000; // 1秒
      
      const animate = (currentTime) => {
        if (!startTime) startTime = currentTime;
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        
        // 使用 easeOutBounce 緩動函數
        const easeOutBounce = (t) => {
          if (t < 1/2.75) return 7.5625 * t * t;
          else if (t < 2/2.75) return 7.5625 * (t -= 1.5/2.75) * t + 0.75;
          else if (t < 2.5/2.75) return 7.5625 * (t -= 2.25/2.75) * t + 0.9375;
          else return 7.5625 * (t -= 2.625/2.75) * t + 0.984375;
        };
        
        this.drawBarChart(easeOutBounce(progress));
        
        if (progress < 1) {
          this.animationFrame = requestAnimationFrame(animate);
        }
      };
      
      this.animationFrame = requestAnimationFrame(animate);
    },
    
    onMouseDown(event) {
      const canvas = this.$refs.barCanvas;
      const rect = canvas.getBoundingClientRect();
      const mouseX = event.clientX - rect.left;
      this.mouseY = event.clientY - rect.top;
      
      // 檢查是否點擊到某個條狀
      const padding = 80;
      const chartWidth = canvas.width - padding * 2;
      const barWidth = chartWidth / this.chartData.length * 0.8;
      const barSpacing = chartWidth / this.chartData.length * 0.2;
      
      this.chartData.forEach((item, index) => {
        const x = padding + index * (barWidth + barSpacing) + barSpacing / 2;
        
        if (mouseX >= x && mouseX <= x + barWidth) {
          this.isDragging = true;
          this.dragIndex = index;
          this.dragStartY = this.mouseY;
          this.dragStartValue = item.value;
          canvas.style.cursor = 'grabbing';
        }
      });
    },
    
    onMouseMove(event) {
      const canvas = this.$refs.barCanvas;
      const rect = canvas.getBoundingClientRect();
      const mouseX = event.clientX - rect.left;
      this.mouseY = event.clientY - rect.top;
      
      if (this.isDragging && this.dragIndex !== -1) {
        // 計算新的數值
        const deltaY = this.dragStartY - this.mouseY; // Y軸向上為正
        const maxValue = Math.max(...this.chartData.map(d => d.value));
        const chartHeight = canvas.height - 160;
        const valueChange = (deltaY / chartHeight) * maxValue;
        
        const newValue = Math.max(1, Math.round(this.dragStartValue + valueChange));
        this.chartData[this.dragIndex].value = newValue;
        
        this.drawBarChart();
      } else {
        // 檢查滑鼠是否在某個條狀上方
        const padding = 80;
        const chartWidth = canvas.width - padding * 2;
        const barWidth = chartWidth / this.chartData.length * 0.8;
        const barSpacing = chartWidth / this.chartData.length * 0.2;
        
        let overBar = false;
        this.chartData.forEach((item, index) => {
          const x = padding + index * (barWidth + barSpacing) + barSpacing / 2;
          
          if (mouseX >= x && mouseX <= x + barWidth) {
            overBar = true;
          }
        });
        
        canvas.style.cursor = overBar ? 'grab' : 'default';
      }
    },
    
    onMouseUp() {
      this.isDragging = false;
      this.dragIndex = -1;
      const canvas = this.$refs.barCanvas;
      canvas.style.cursor = 'default';
    },
    
    onMouseLeave() {
      this.isDragging = false;
      this.dragIndex = -1;
      const canvas = this.$refs.barCanvas;
      canvas.style.cursor = 'default';
    },
    
    clearCanvas() {
      this.chartData = [];
      const canvas = this.$refs.barCanvas;
      const ctx = canvas.getContext('2d');
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  }
}
</script>

<style scoped>
.bar-chart-container {
  padding: 20px;
  text-align: center;
  max-width: 900px;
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
  background: #4CAF50;
  color: white;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-size: 14px;
  font-weight: bold;
  transition: background 0.3s ease;
}

.btn:hover {
  background: #45a049;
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

.input-group input {
  padding: 8px 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 14px;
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
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 10px;
}

.data-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 15px;
  background: white;
  border-radius: 6px;
  box-shadow: 0 1px 3px rgba(0,0,0,0.1);
}

.label {
  font-weight: bold;
  color: #333;
}

.value {
  color: #666;
  font-family: monospace;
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

.info {
  margin: 20px 0;
  padding: 15px;
  background: #e8f5e8;
  border-radius: 8px;
  text-align: left;
}

.info p {
  margin: 0;
  color: #2c3e50;
  font-size: 14px;
}
</style>
