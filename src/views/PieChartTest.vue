<template>
  <div class="pie-chart-container">
    <h1>Canvas 圓餅圖測試</h1>
    <div class="back-button">
      <router-link to="/" class="btn-back">← 返回首頁</router-link>
    </div>
    
    <canvas 
      ref="pieCanvas" 
      width="600" 
      height="600"
      class="chart-canvas"
      @mousedown="onMouseDown"
      @mousemove="onMouseMove"
      @mouseup="onMouseUp"
      @mouseleave="onMouseLeave"
    ></canvas>
    
    <div class="controls">
      <button @click="drawPieChart" class="btn">繪製圓餅圖</button>
      <button @click="addRandomSlice" class="btn">增加隨機切片</button>
      <button @click="toggle3D" class="btn">{{ is3D ? '關閉' : '開啟' }}3D效果</button>
      <button @click="clearCanvas" class="btn clear">清除畫布</button>
    </div>
    
    <div class="drag-info">
      <p><strong>拖拉功能：</strong>點擊並拖拉圓餅切片來調整其大小！拖拉方向：靠近中心=數值減少，遠離中心=數值增加</p>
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
    
    <div class="legend">
      <h3>圖例</h3>
      <div class="legend-items">
        <div v-for="(item, index) in chartData" :key="index" class="legend-item">
          <div class="color-box" :style="{ backgroundColor: item.color }"></div>
          <span class="label">{{ item.label }}</span>
          <span class="value">{{ item.value }} ({{ getPercentage(item.value) }}%)</span>
          <button @click="removeSlice(index)" class="btn-remove">×</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'PieChartTest',
  data() {
    return {
      chartData: [
        { label: 'Apple', value: 30, color: '#FF6384' },
        { label: 'Orange', value: 25, color: '#36A2EB' },
        { label: 'Banana', value: 20, color: '#FFCE56' },
        { label: 'Grape', value: 15, color: '#4BC0C0' },
        { label: 'Cherry', value: 10, color: '#9966FF' }
      ],
      newLabel: '',
      newValue: 0,
      newColor: '#FF6384',
      is3D: false,
      isDragging: false,
      dragIndex: -1,
      dragStartAngle: 0,
      dragStartValue: 0
    }
  },
  computed: {
    totalValue() {
      return this.chartData.reduce((sum, item) => sum + item.value, 0);
    }
  },
  mounted() {
    this.drawPieChart();
  },
  methods: {
    drawPieChart() {
      const canvas = this.$refs.pieCanvas;
      const ctx = canvas.getContext('2d');
      
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      if (this.chartData.length === 0 || this.totalValue === 0) return;
      
      const centerX = canvas.width / 2;
      const centerY = canvas.height / 2;
      const radius = Math.min(centerX, centerY) - 80;
      
      let currentAngle = -Math.PI / 2; // 從12點鐘方向開始
      
      // 3D效果偏移
      const shadowOffset = this.is3D ? 10 : 0;
      
      // 繪製陰影（3D效果）
      if (this.is3D) {
        this.chartData.forEach(item => {
          const sliceAngle = (item.value / this.totalValue) * 2 * Math.PI;
          
          ctx.beginPath();
          ctx.moveTo(centerX + shadowOffset, centerY + shadowOffset);
          ctx.arc(centerX + shadowOffset, centerY + shadowOffset, radius, currentAngle, currentAngle + sliceAngle);
          ctx.closePath();
          
          ctx.fillStyle = this.darkenColor(item.color, 0.3);
          ctx.fill();
          
          currentAngle += sliceAngle;
        });
        
        currentAngle = -Math.PI / 2;
      }
      
      // 繪製主要圓餅圖
      this.chartData.forEach(item => {
        const sliceAngle = (item.value / this.totalValue) * 2 * Math.PI;
        
        ctx.beginPath();
        ctx.moveTo(centerX, centerY);
        ctx.arc(centerX, centerY, radius, currentAngle, currentAngle + sliceAngle);
        ctx.closePath();
        
        // 填充顏色
        ctx.fillStyle = item.color;
        ctx.fill();
        
        // 繪製邊框
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 3;
        ctx.stroke();
        
        // 繪製標籤
        const labelAngle = currentAngle + sliceAngle / 2;
        const labelX = centerX + Math.cos(labelAngle) * (radius * 0.7);
        const labelY = centerY + Math.sin(labelAngle) * (radius * 0.7);
        
        ctx.fillStyle = '#000';
        ctx.font = 'bold 14px Arial';
        ctx.textAlign = 'center';
        ctx.fillText(item.label, labelX, labelY);
        
        // 繪製百分比
        const percentX = centerX + Math.cos(labelAngle) * (radius * 0.5);
        const percentY = centerY + Math.sin(labelAngle) * (radius * 0.5);
        ctx.font = '12px Arial';
        ctx.fillStyle = '#fff';
        ctx.fillText(`${this.getPercentage(item.value)}%`, percentX, percentY + 16);
        
        currentAngle += sliceAngle;
      });
    },
    
    darkenColor(color, amount) {
      const hex = color.replace('#', '');
      const r = Math.max(0, parseInt(hex.substr(0, 2), 16) - Math.floor(255 * amount));
      const g = Math.max(0, parseInt(hex.substr(2, 2), 16) - Math.floor(255 * amount));
      const b = Math.max(0, parseInt(hex.substr(4, 2), 16) - Math.floor(255 * amount));
      
      return `rgb(${r}, ${g}, ${b})`;
    },
    
    getPercentage(value) {
      return Math.round((value / this.totalValue) * 100);
    },
    
    addRandomSlice() {
      const colors = ['#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0', '#9966FF', '#FF9F40', '#C9CBCF', '#4BC0C0'];
      const fruits = ['Mango', 'Pineapple', 'Strawberry', 'Kiwi', 'Peach', 'Watermelon', 'Blueberry'];
      const usedLabels = this.chartData.map(item => item.label);
      const availableLabels = fruits.filter(fruit => !usedLabels.includes(fruit));
      
      if (availableLabels.length > 0) {
        const randomLabel = availableLabels[Math.floor(Math.random() * availableLabels.length)];
        const randomValue = Math.floor(Math.random() * 30) + 5;
        const randomColor = colors[Math.floor(Math.random() * colors.length)];
        
        this.chartData.push({
          label: randomLabel,
          value: randomValue,
          color: randomColor
        });
        
        this.drawPieChart();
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
        this.drawPieChart();
      }
    },
    
    removeSlice(index) {
      this.chartData.splice(index, 1);
      this.drawPieChart();
    },
    
    toggle3D() {
      this.is3D = !this.is3D;
      this.drawPieChart();
    },
    
    clearCanvas() {
      this.chartData = [];
      const canvas = this.$refs.pieCanvas;
      const ctx = canvas.getContext('2d');
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    },
    
    onMouseDown(event) {
      const canvas = this.$refs.pieCanvas;
      const rect = canvas.getBoundingClientRect();
      const mouseX = event.clientX - rect.left;
      const mouseY = event.clientY - rect.top;
      
      const centerX = canvas.width / 2;
      const centerY = canvas.height / 2;
      const radius = Math.min(centerX, centerY) - 80;
      
      const distance = Math.sqrt((mouseX - centerX) ** 2 + (mouseY - centerY) ** 2);
      
      if (distance <= radius && distance >= 20) {
        const angle = Math.atan2(mouseY - centerY, mouseX - centerX);
        const normalizedAngle = (angle + Math.PI / 2 + 2 * Math.PI) % (2 * Math.PI);
        
        let currentAngle = 0;
        for (let i = 0; i < this.chartData.length; i++) {
          const sliceAngle = (this.chartData[i].value / this.totalValue) * 2 * Math.PI;
          if (normalizedAngle >= currentAngle && normalizedAngle < currentAngle + sliceAngle) {
            this.isDragging = true;
            this.dragIndex = i;
            this.dragStartAngle = normalizedAngle;
            this.dragStartValue = this.chartData[i].value;
            canvas.style.cursor = 'grabbing';
            break;
          }
          currentAngle += sliceAngle;
        }
      }
    },
    
    onMouseMove(event) {
      const canvas = this.$refs.pieCanvas;
      const rect = canvas.getBoundingClientRect();
      const mouseX = event.clientX - rect.left;
      const mouseY = event.clientY - rect.top;
      
      const centerX = canvas.width / 2;
      const centerY = canvas.height / 2;
      const radius = Math.min(centerX, centerY) - 80;
      const distance = Math.sqrt((mouseX - centerX) ** 2 + (mouseY - centerY) ** 2);
      
      if (this.isDragging && this.dragIndex !== -1) {
        // 根據滑鼠距離中心的距離來調整數值
        const normalizedDistance = Math.max(0.2, Math.min(1, distance / radius));
        const newValue = Math.max(1, Math.round(this.dragStartValue * normalizedDistance * 2));
        
        this.chartData[this.dragIndex].value = newValue;
        this.drawPieChart();
      } else {
        // 檢查滑鼠是否在圓餅圖區域內
        canvas.style.cursor = (distance <= radius && distance >= 20) ? 'grab' : 'default';
      }
    },
    
    onMouseUp() {
      this.isDragging = false;
      this.dragIndex = -1;
      const canvas = this.$refs.pieCanvas;
      canvas.style.cursor = 'default';
    },
    
    onMouseLeave() {
      this.isDragging = false;
      this.dragIndex = -1;
      const canvas = this.$refs.pieCanvas;
      canvas.style.cursor = 'default';
    }
  }
}
</script>

<style scoped>
.pie-chart-container {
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
  background: #e55370;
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
  grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
  gap: 10px;
}

.legend-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 15px;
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

.drag-info {
  margin: 20px 0;
  padding: 15px;
  background: #ffe8e8;
  border-radius: 8px;
  text-align: left;
}

.drag-info p {
  margin: 0;
  color: #2c3e50;
  font-size: 14px;
}
</style>
