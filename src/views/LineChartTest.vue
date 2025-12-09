<template>
  <div class="line-chart-container">
    <h1>Canvas 點線圖測試</h1>
    <div class="back-button">
      <router-link to="/" class="btn-back">← 返回首頁</router-link>
    </div>
    
    <canvas 
      ref="lineCanvas" 
      width="800" 
      height="400"
      class="chart-canvas"
      @mousedown="onMouseDown"
      @mousemove="onMouseMove"
      @mouseup="onMouseUp"
      @mouseleave="onMouseLeave"
    ></canvas>
    
    <div class="controls">
      <button @click="drawLineChart" class="btn">繪製點線圖</button>
      <button @click="addRandomData" class="btn">增加隨機數據</button>
      <button @click="clearCanvas" class="btn clear">清除畫布</button>
    </div>
    
    <div class="info">
      <p><strong>拖拉功能：</strong>點擊並拖拉任何數據點來改變其位置！</p>
      <p><strong>統計信息：</strong></p>
      <ul>
        <li>總點數: {{ dataPoints.length }}</li>
        <li>X範圍: {{ dataPoints.length > 0 ? Math.min(...dataPoints.map(p => p.x)) + ' - ' + Math.max(...dataPoints.map(p => p.x)) : 'N/A' }}</li>
        <li>Y範圍: {{ dataPoints.length > 0 ? Math.min(...dataPoints.map(p => p.y)) + ' - ' + Math.max(...dataPoints.map(p => p.y)) : 'N/A' }}</li>
      </ul>
    </div>
    
    <div class="data-display">
      <h3>當前數據：</h3>
      <p>{{ dataPoints.map(p => `(${p.x}, ${p.y})`).join(', ') }}</p>
    </div>
  </div>
</template>

<script>
export default {
  name: 'LineChartTest',
  data() {
    return {
      dataPoints: [
        { x: 100, y: 200 },
        { x: 200, y: 150 },
        { x: 300, y: 100 },
        { x: 400, y: 180 },
        { x: 500, y: 80 },
        { x: 600, y: 120 }
      ],
      isDragging: false,
      dragIndex: -1,
      mouseX: 0,
      mouseY: 0,
      dragOffset: { x: 0, y: 0 }
    }
  },
  mounted() {
    this.drawLineChart();
  },
  methods: {
    drawLineChart() {
      const canvas = this.$refs.lineCanvas;
      const ctx = canvas.getContext('2d');
      
      // 清除畫布
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      // 繪製背景網格
      this.drawGrid(ctx, canvas);
      
      if (this.dataPoints.length === 0) return;
      
      // 繪製線條
      ctx.beginPath();
      ctx.strokeStyle = '#E0E0E0';
      ctx.lineWidth = 3;
      
      this.dataPoints.forEach((point, index) => {
        if (index === 0) {
          ctx.moveTo(point.x, point.y);
        } else {
          ctx.lineTo(point.x, point.y);
        }
      });
      ctx.stroke();
      
      // 繪製點
      this.dataPoints.forEach((point, index) => {
        ctx.beginPath();
        ctx.arc(point.x, point.y, 6, 0, 2 * Math.PI);
        ctx.fillStyle = '#DC85FF';
        ctx.fill();
        ctx.strokeStyle = '#FFF';
        ctx.lineWidth = 2;
        ctx.stroke();
        
        // 如果正在拖拉這個點，給它特殊的視覺效果
        if (this.isDragging && this.dragIndex === index) {
          ctx.beginPath();
          ctx.arc(point.x, point.y, 10, 0, 2 * Math.PI);
          ctx.strokeStyle = '#00FF00';
          ctx.lineWidth = 3;
          ctx.stroke();
        }
        
        // 顯示數值
        ctx.fillStyle = '#333';
        ctx.font = '12px Arial';
        ctx.textAlign = 'center';
        ctx.fillText(`${index + 1}`, point.x, point.y - 15);
      });
    },
    
    drawGrid(ctx, canvas) {
      ctx.strokeStyle = '#e0e0e0';
      ctx.lineWidth = 1;
      
      // 垂直線
      for (let x = 50; x < canvas.width; x += 50) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvas.height);
        ctx.stroke();
      }
      
      // 水平線
      for (let y = 50; y < canvas.height; y += 50) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(canvas.width, y);
        ctx.stroke();
      }
    },
    
    addRandomData() {
      const newPoint = {
        x: Math.random() * 700 + 50,
        y: Math.random() * 300 + 50
      };
      this.dataPoints.push(newPoint);
      this.drawLineChart();
    },
    
    clearCanvas() {
      this.dataPoints = [];
      const canvas = this.$refs.lineCanvas;
      const ctx = canvas.getContext('2d');
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      this.drawGrid(ctx, canvas);
    },
    
    onMouseDown(event) {
      const canvas = this.$refs.lineCanvas;
      const rect = canvas.getBoundingClientRect();
      this.mouseX = event.clientX - rect.left;
      this.mouseY = event.clientY - rect.top;
      
      // 檢查是否點擊到某個數據點
      for (let i = 0; i < this.dataPoints.length; i++) {
        const point = this.dataPoints[i];
        const distance = Math.sqrt(
          (this.mouseX - point.x) ** 2 + (this.mouseY - point.y) ** 2
        );
        
        if (distance <= 10) { // 10像素的點擊範圍
          this.isDragging = true;
          this.dragIndex = i;
          this.dragOffset.x = this.mouseX - point.x;
          this.dragOffset.y = this.mouseY - point.y;
          canvas.style.cursor = 'grabbing';
          break;
        }
      }
    },
    
    onMouseMove(event) {
      const canvas = this.$refs.lineCanvas;
      const rect = canvas.getBoundingClientRect();
      this.mouseX = event.clientX - rect.left;
      this.mouseY = event.clientY - rect.top;
      
      if (this.isDragging && this.dragIndex !== -1) {
        // 更新被拖拉點的位置
        const newX = Math.max(0, Math.min(800, this.mouseX - this.dragOffset.x));
        const newY = Math.max(0, Math.min(400, this.mouseY - this.dragOffset.y));
        
        this.dataPoints[this.dragIndex].x = newX;
        this.dataPoints[this.dragIndex].y = newY;
        
        this.drawLineChart();
      } else {
        // 檢查滑鼠是否在某個數據點上方
        let overPoint = false;
        for (let i = 0; i < this.dataPoints.length; i++) {
          const point = this.dataPoints[i];
          const distance = Math.sqrt(
            (this.mouseX - point.x) ** 2 + (this.mouseY - point.y) ** 2
          );
          
          if (distance <= 10) {
            overPoint = true;
            break;
          }
        }
        
        canvas.style.cursor = overPoint ? 'grab' : 'default';
      }
    },
    
    onMouseUp() {
      this.isDragging = false;
      this.dragIndex = -1;
      const canvas = this.$refs.lineCanvas;
      canvas.style.cursor = 'default';
    },
    
    onMouseLeave() {
      this.isDragging = false;
      this.dragIndex = -1;
      const canvas = this.$refs.lineCanvas;
      canvas.style.cursor = 'default';
    }
  }
}
</script>

<style scoped>
.line-chart-container {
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
  margin: 0 10px;
  padding: 12px 24px;
  background: #2196F3;
  color: white;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-size: 14px;
  font-weight: bold;
  transition: background 0.3s ease;
}

.btn:hover {
  background: #1976D2;
}

.btn.clear {
  background: #f44336;
}

.btn.clear:hover {
  background: #d32f2f;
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
}

.data-display p {
  font-family: monospace;
  font-size: 14px;
  color: #666;
  word-break: break-all;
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
</style>
