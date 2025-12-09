<template>
  <div class="waterfall-chart-container">
    <h1>Canvas 瀑布圖測試</h1>
    <div class="back-button">
      <router-link to="/" class="btn-back">← 返回首頁</router-link>
    </div>
    
    <canvas 
      ref="waterfallCanvas" 
      width="800" 
      height="500"
      class="chart-canvas"
      @mousedown="onMouseDown"
      @mousemove="onMouseMove"
      @mouseup="onMouseUp"
      @mouseleave="onMouseLeave"
    ></canvas>
    <canvas 
      ref="waterfallCanvas" 
      width="1000" 
      height="600"
      class="chart-canvas"
    ></canvas>
    
    <div class="controls">
      <button @click="drawWaterfallChart" class="btn">繪製瀑布圖</button>
      <button @click="addRandomItem" class="btn">新增隨機項目</button>
      <button @click="toggleAnimation" class="btn">{{ showAnimation ? '關閉' : '開啟' }}動畫</button>
      <button @click="toggleValues" class="btn">{{ showValues ? '隱藏' : '顯示' }}數值</button>
      <button @click="resetData" class="btn clear">重置數據</button>
    </div>
    
    <div class="data-controls">
      <div class="item-controls">
        <h3>新增項目</h3>
        <div class="input-group">
          <label>項目名稱:</label>
          <input v-model="newItemName" type="text" placeholder="輸入項目名稱">
        </div>
        <div class="input-group">
          <label>數值:</label>
          <input v-model.number="newItemValue" type="number" placeholder="正數為增加，負數為減少">
        </div>
        <div class="input-group">
          <label>類型:</label>
          <select v-model="newItemType">
            <option value="increase">增加項目</option>
            <option value="decrease">減少項目</option>
            <option value="total">小計</option>
          </select>
        </div>
        <button @click="addCustomItem" class="btn">新增項目</button>
      </div>
      
      <div class="data-table">
        <h3>瀑布數據</h3>
        <div class="table-container">
          <table>
            <thead>
              <tr>
                <th>項目</th>
                <th>數值</th>
                <th>累計</th>
                <th>類型</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(item, index) in chartData" :key="index">
                <td>{{ item.label }}</td>
                <td :class="getValueClass(item.value)">{{ formatValue(item.value) }}</td>
                <td>{{ formatValue(item.cumulative) }}</td>
                <td>
                  <span :class="'type-' + item.type">{{ getTypeLabel(item.type) }}</span>
                </td>
                <td>
                  <button @click="removeItem(index)" class="btn-remove" :disabled="item.type === 'start' || item.type === 'end'">×</button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
    
    <div class="info">
      <p><strong>瀑布圖說明：</strong></p>
      <ul>
        <li>顯示從起始值到最終值的累積變化過程</li>
        <li>綠色條表示正向影響（增加）</li>
        <li>紅色條表示負向影響（減少）</li>
        <li>藍色條表示小計或最終總計</li>
        <li>連接線顯示數值間的流動關係</li>
        <li>適用於財務分析、業績變化、成本分解等場景</li>
      </ul>
    </div>
  </div>
</template>

<script>
export default {
  name: 'WaterfallChartTest',
  data() {
    return {
      chartData: [
        { label: '期初餘額', value: 1000, cumulative: 1000, type: 'start' },
        { label: '營業收入', value: 500, cumulative: 1500, type: 'increase' },
        { label: '營業成本', value: -200, cumulative: 1300, type: 'decrease' },
        { label: '管理費用', value: -150, cumulative: 1150, type: 'decrease' },
        { label: '營業利潤', value: 0, cumulative: 1150, type: 'total' },
        { label: '營業外收入', value: 80, cumulative: 1230, type: 'increase' },
        { label: '營業外支出', value: -30, cumulative: 1200, type: 'decrease' },
        { label: '期末餘額', value: 0, cumulative: 1200, type: 'end' }
      ],
      newItemName: '',
      newItemValue: 0,
      newItemType: 'increase',
      showAnimation: true,
      showValues: true,
      animationProgress: 0,
      isDragging: false,
      dragIndex: -1
    }
  },
  mounted() {
    this.updateCumulative();
    this.drawWaterfallChart();
  },
  methods: {
    drawWaterfallChart() {
      if (this.showAnimation) {
        this.animateChart();
      } else {
        this.renderChart(1);
      }
    },
    
    animateChart() {
      let startTime = null;
      const duration = 2500;
      
      const animate = (currentTime) => {
        if (!startTime) startTime = currentTime;
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        
        const easeOutQuart = (t) => 1 - Math.pow(1 - t, 4);
        this.renderChart(easeOutQuart(progress));
        
        if (progress < 1) {
          requestAnimationFrame(animate);
        }
      };
      
      requestAnimationFrame(animate);
    },
    
    renderChart(progress = 1) {
      const canvas = this.$refs.waterfallCanvas;
      const ctx = canvas.getContext('2d');
      
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      const padding = 80;
      const chartWidth = canvas.width - padding * 2;
      const chartHeight = canvas.height - padding * 2;
      
      // 繪製背景
      this.drawBackground(ctx, padding, chartWidth, chartHeight);
      
      if (this.chartData.length === 0) return;
      
      const maxValue = Math.max(...this.chartData.map(d => Math.abs(d.cumulative))) * 1.2;
      const minValue = Math.min(...this.chartData.map(d => d.cumulative));
      const baseline = minValue < 0 ? Math.abs(minValue) : 0;
      const totalRange = maxValue + baseline;
      
      const barWidth = chartWidth / this.chartData.length * 0.6;
      const barSpacing = chartWidth / this.chartData.length;
      
      // 繪製瀑布條形圖
      this.chartData.forEach((item, index) => {
        const x = padding + index * barSpacing + (barSpacing - barWidth) / 2;
        const animatedHeight = this.getBarHeight(item, totalRange, chartHeight) * progress;
        const y = this.getBarY(item, totalRange, chartHeight, padding, baseline);
        
        // 繪製條形
        this.drawBar(ctx, x, y, barWidth, animatedHeight, item.type);
        
        // 繪製連接線
        if (index > 0) {
          this.drawConnectionLine(ctx, index, barSpacing, padding, totalRange, chartHeight, baseline, progress);
        }
        
        // 繪製標籤
        this.drawLabel(ctx, x + barWidth / 2, y + animatedHeight + 15, item.label);
        
        // 繪製數值
        if (this.showValues) {
          this.drawValue(ctx, x + barWidth / 2, y - 10, item, animatedHeight);
        }
      });
      
      // 繪製軸線
      this.drawAxes(ctx, padding, chartWidth, chartHeight, totalRange, baseline);
    },
    
    drawBackground(ctx, padding, chartWidth, chartHeight) {
      // 繪製背景
      ctx.fillStyle = '#fafafa';
      ctx.fillRect(padding, padding, chartWidth, chartHeight);
      
      // 繪製網格線
      ctx.strokeStyle = '#e0e0e0';
      ctx.lineWidth = 1;
      
      // 水平網格線
      for (let i = 0; i <= 10; i++) {
        const y = padding + (i / 10) * chartHeight;
        ctx.beginPath();
        ctx.moveTo(padding, y);
        ctx.lineTo(padding + chartWidth, y);
        ctx.stroke();
      }
    },
    
    getBarHeight(item, totalRange, chartHeight) {
      if (item.type === 'start' || item.type === 'end' || item.type === 'total') {
        return Math.abs(item.cumulative) / totalRange * chartHeight;
      } else {
        return Math.abs(item.value) / totalRange * chartHeight;
      }
    },
    
    getBarY(item, totalRange, chartHeight, padding, baseline) {
      if (item.type === 'start' || item.type === 'end' || item.type === 'total') {
        if (item.cumulative >= 0) {
          return padding + chartHeight - (item.cumulative + baseline) / totalRange * chartHeight;
        } else {
          return padding + chartHeight - baseline / totalRange * chartHeight;
        }
      } else {
        const prevCumulative = this.getPreviousCumulative(item);
        const startY = padding + chartHeight - (prevCumulative + baseline) / totalRange * chartHeight;
        const endY = padding + chartHeight - (item.cumulative + baseline) / totalRange * chartHeight;
        return Math.min(startY, endY);
      }
    },
    
    drawBar(ctx, x, y, width, height, type) {
      let color;
      switch (type) {
        case 'increase':
          color = '#4CAF50';
          break;
        case 'decrease':
          color = '#F44336';
          break;
        case 'start':
        case 'end':
        case 'total':
          color = '#2196F3';
          break;
        default:
          color = '#9E9E9E';
      }
      
      // 繪製條形
      ctx.fillStyle = color;
      ctx.fillRect(x, y, width, height);
      
      // 繪製邊框
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 2;
      ctx.strokeRect(x, y, width, height);
      
      // 如果正在拖拉這個條形，給它特殊的視覺效果
      if (this.isDragging && this.dragIndex === index && item.type !== 'start' && item.type !== 'end' && item.type !== 'total') {
        ctx.strokeStyle = '#00FF00';
        ctx.lineWidth = 4;
        ctx.strokeRect(x - 2, y - 2, width + 4, height + 4);
        
        // 顯示數值
        ctx.fillStyle = '#333';
        ctx.font = 'bold 14px Arial';
        ctx.textAlign = 'center';
        ctx.fillText(item.value, x + width/2, y - 10);
      }
      
      // 添加漸變效果
      const gradient = ctx.createLinearGradient(x, y, x + width, y);
      gradient.addColorStop(0, color + 'CC');
      gradient.addColorStop(1, color + '88');
      ctx.fillStyle = gradient;
      ctx.fillRect(x, y, width, height);
    },
    
    drawConnectionLine(ctx, index, barSpacing, padding, totalRange, chartHeight, baseline, progress) {
      const currentItem = this.chartData[index];
      const prevItem = this.chartData[index - 1];
      
      if (currentItem.type === 'total' || currentItem.type === 'start' || currentItem.type === 'end') return;
      
      const prevX = padding + (index - 1) * barSpacing + barSpacing * 0.8;
      const currentX = padding + index * barSpacing + barSpacing * 0.2;
      
      const prevY = padding + chartHeight - (prevItem.cumulative + baseline) / totalRange * chartHeight;
      const currentY = padding + chartHeight - (prevItem.cumulative + baseline) / totalRange * chartHeight;
      
      ctx.strokeStyle = '#666';
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 5]);
      
      ctx.beginPath();
      ctx.moveTo(prevX, prevY);
      ctx.lineTo(currentX * progress + prevX * (1 - progress), currentY);
      ctx.stroke();
      
      ctx.setLineDash([]);
    },
    
    drawLabel(ctx, x, y, label) {
      ctx.fillStyle = '#333';
      ctx.font = '12px Arial';
      ctx.textAlign = 'center';
      
      // 處理長標籤的換行
      const maxWidth = 80;
      const words = label.split('');
      let line = '';
      let lineY = y;
      
      for (let i = 0; i < words.length; i++) {
        const testLine = line + words[i];
        const metrics = ctx.measureText(testLine);
        
        if (metrics.width > maxWidth && line !== '') {
          ctx.fillText(line, x, lineY);
          line = words[i];
          lineY += 15;
        } else {
          line = testLine;
        }
      }
      ctx.fillText(line, x, lineY);
    },
    
    drawValue(ctx, x, y, item, height) {
      ctx.fillStyle = '#333';
      ctx.font = 'bold 12px Arial';
      ctx.textAlign = 'center';
      
      let value;
      if (item.type === 'start' || item.type === 'end' || item.type === 'total') {
        value = this.formatValue(item.cumulative);
      } else {
        value = this.formatValue(item.value);
      }
      
      // 調整數值顯示位置
      const textY = height > 30 ? y + height / 2 + 4 : y - 5;
      ctx.fillStyle = height > 30 ? '#fff' : '#333';
      ctx.fillText(value, x, textY);
    },
    
    drawAxes(ctx, padding, chartWidth, chartHeight, totalRange, baseline) {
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
      
      // 繪製Y軸標籤
      ctx.fillStyle = '#666';
      ctx.font = '12px Arial';
      ctx.textAlign = 'right';
      
      for (let i = 0; i <= 10; i++) {
        const value = (totalRange / 10) * (10 - i) - baseline;
        const y = padding + (i / 10) * chartHeight;
        ctx.fillText(this.formatValue(value), padding - 10, y + 4);
      }
      
      // 繪製標題
      ctx.textAlign = 'center';
      ctx.font = 'bold 16px Arial';
      ctx.fillStyle = '#333';
      ctx.fillText('財務瀑布分析圖', padding + chartWidth / 2, 30);
    },
    
    getPreviousCumulative(item) {
      const index = this.chartData.indexOf(item);
      return index > 0 ? this.chartData[index - 1].cumulative : 0;
    },
    
    updateCumulative() {
      let cumulative = 0;
      this.chartData.forEach((item, index) => {
        if (item.type === 'start') {
          cumulative = item.value;
          item.cumulative = cumulative;
        } else if (item.type === 'total' || item.type === 'end') {
          item.cumulative = cumulative;
          item.value = 0;
        } else {
          cumulative += item.value;
          item.cumulative = cumulative;
        }
      });
    },
    
    addRandomItem() {
      const names = ['新增收入', '額外成本', '意外收益', '臨時費用', '投資回報', '罰款支出', '補貼收入', '稅務調整'];
      const usedNames = this.chartData.map(d => d.label);
      const availableNames = names.filter(n => !usedNames.includes(n));
      
      if (availableNames.length > 0) {
        const name = availableNames[Math.floor(Math.random() * availableNames.length)];
        const value = (Math.random() - 0.5) * 400; // -200 to 200
        const type = value > 0 ? 'increase' : 'decrease';
        
        // 插入到倒數第二個位置（最終總計之前）
        const insertIndex = this.chartData.length - 1;
        this.chartData.splice(insertIndex, 0, {
          label: name,
          value: Math.round(value),
          cumulative: 0,
          type: type
        });
        
        this.updateCumulative();
        this.drawWaterfallChart();
      }
    },
    
    addCustomItem() {
      if (this.newItemName.trim() && this.newItemValue !== 0) {
        const insertIndex = this.chartData.length - 1;
        this.chartData.splice(insertIndex, 0, {
          label: this.newItemName.trim(),
          value: this.newItemType === 'total' ? 0 : this.newItemValue,
          cumulative: 0,
          type: this.newItemType
        });
        
        this.newItemName = '';
        this.newItemValue = 0;
        this.updateCumulative();
        this.drawWaterfallChart();
      }
    },
    
    removeItem(index) {
      const item = this.chartData[index];
      if (item.type !== 'start' && item.type !== 'end') {
        this.chartData.splice(index, 1);
        this.updateCumulative();
        this.drawWaterfallChart();
      }
    },
    
    toggleAnimation() {
      this.showAnimation = !this.showAnimation;
    },
    
    toggleValues() {
      this.showValues = !this.showValues;
      this.drawWaterfallChart();
    },
    
    onMouseDown(event) {
      const canvas = this.$refs.waterfallCanvas;
      const rect = canvas.getBoundingClientRect();
      const mouseX = event.clientX - rect.left;
      const mouseY = event.clientY - rect.top;
      
      const padding = 60;
      const chartWidth = canvas.width - padding * 2;
      const chartHeight = canvas.height - padding * 2;
      const barSpacing = chartWidth / this.chartData.length;
      
      // 檢查是否點擊到某個條形
      for (let index = 0; index < this.chartData.length; index++) {
        const item = this.chartData[index];
        
        // 只允許拖拽 increase 和 decrease 類型的條形
        if (item.type === 'start' || item.type === 'end' || item.type === 'total') continue;
        
        const x = padding + index * barSpacing + barSpacing * 0.2;
        const width = barSpacing * 0.6;
        
        if (mouseX >= x && mouseX <= x + width) {
          this.isDragging = true;
          this.dragIndex = index;
          canvas.style.cursor = 'grabbing';
          return;
        }
      }
    },
    
    onMouseMove(event) {
      const canvas = this.$refs.waterfallCanvas;
      const rect = canvas.getBoundingClientRect();
      const mouseX = event.clientX - rect.left;
      const mouseY = event.clientY - rect.top;
      
      if (this.isDragging && this.dragIndex !== -1) {
        const padding = 60;
        const chartHeight = canvas.height - padding * 2;
        const maxRange = Math.max(...this.chartData.map(d => Math.abs(d.cumulative)));
        
        // 計算新的數值
        const relativeY = (chartHeight - (mouseY - padding)) / chartHeight;
        const newValue = Math.round((relativeY - 0.5) * maxRange * 2);
        
        // 更新數據
        const item = this.chartData[this.dragIndex];
        if (item.type === 'increase') {
          item.value = Math.max(0, newValue);
        } else if (item.type === 'decrease') {
          item.value = Math.min(0, newValue);
        }
        
        this.updateCumulative();
        this.drawWaterfallChart();
      } else {
        // 檢查滑鼠是否在某個可拖拽的條形上方
        const padding = 60;
        const chartWidth = canvas.width - padding * 2;
        const barSpacing = chartWidth / this.chartData.length;
        
        let overDraggableBar = false;
        for (let index = 0; index < this.chartData.length; index++) {
          const item = this.chartData[index];
          
          if (item.type === 'start' || item.type === 'end' || item.type === 'total') continue;
          
          const x = padding + index * barSpacing + barSpacing * 0.2;
          const width = barSpacing * 0.6;
          
          if (mouseX >= x && mouseX <= x + width) {
            overDraggableBar = true;
            break;
          }
        }
        
        canvas.style.cursor = overDraggableBar ? 'grab' : 'default';
      }
    },
    
    onMouseUp() {
      this.isDragging = false;
      this.dragIndex = -1;
      const canvas = this.$refs.waterfallCanvas;
      canvas.style.cursor = 'default';
    },
    
    onMouseLeave() {
      this.isDragging = false;
      this.dragIndex = -1;
      const canvas = this.$refs.waterfallCanvas;
      canvas.style.cursor = 'default';
    },
    
    resetData() {
      this.chartData = [
        { label: '期初餘額', value: 1000, cumulative: 1000, type: 'start' },
        { label: '營業收入', value: 500, cumulative: 1500, type: 'increase' },
        { label: '營業成本', value: -200, cumulative: 1300, type: 'decrease' },
        { label: '管理費用', value: -150, cumulative: 1150, type: 'decrease' },
        { label: '營業利潤', value: 0, cumulative: 1150, type: 'total' },
        { label: '營業外收入', value: 80, cumulative: 1230, type: 'increase' },
        { label: '營業外支出', value: -30, cumulative: 1200, type: 'decrease' },
        { label: '期末餘額', value: 0, cumulative: 1200, type: 'end' }
      ];
      this.updateCumulative();
      this.drawWaterfallChart();
    },
    
    formatValue(value) {
      return value >= 0 ? `+${value}` : `${value}`;
    },
    
    getValueClass(value) {
      return value > 0 ? 'positive' : value < 0 ? 'negative' : 'neutral';
    },
    
    getTypeLabel(type) {
      const labels = {
        start: '起始',
        end: '結束',
        total: '小計',
        increase: '增加',
        decrease: '減少'
      };
      return labels[type] || type;
    }
  }
}
</script>

<style scoped>
.waterfall-chart-container {
  padding: 20px;
  text-align: center;
  max-width: 1400px;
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

.data-controls {
  margin: 30px 0;
  display: grid;
  grid-template-columns: 1fr 2fr;
  gap: 30px;
}

.item-controls {
  padding: 20px;
  background: #f8f9fa;
  border-radius: 8px;
}

.item-controls h3 {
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

.input-group input, .input-group select {
  padding: 8px 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 14px;
  flex: 1;
}

.data-table {
  padding: 20px;
  background: #f5f5f5;
  border-radius: 8px;
}

.data-table h3 {
  margin-top: 0;
  color: #333;
}

.table-container {
  max-height: 400px;
  overflow-y: auto;
}

table {
  width: 100%;
  border-collapse: collapse;
  background: white;
  border-radius: 6px;
  overflow: hidden;
}

th, td {
  padding: 12px;
  text-align: left;
  border-bottom: 1px solid #ddd;
}

th {
  background: #f0f0f0;
  font-weight: bold;
  color: #333;
}

.positive {
  color: #4CAF50;
  font-weight: bold;
}

.negative {
  color: #F44336;
  font-weight: bold;
}

.neutral {
  color: #666;
}

.type-start, .type-end, .type-total {
  background: #2196F3;
  color: white;
  padding: 2px 8px;
  border-radius: 12px;
  font-size: 12px;
}

.type-increase {
  background: #4CAF50;
  color: white;
  padding: 2px 8px;
  border-radius: 12px;
  font-size: 12px;
}

.type-decrease {
  background: #F44336;
  color: white;
  padding: 2px 8px;
  border-radius: 12px;
  font-size: 12px;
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
