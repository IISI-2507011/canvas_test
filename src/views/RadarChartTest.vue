<template>
  <div class="radar-chart-container">
    <h1>Canvas 多重雷達圖測試</h1>
    <div class="back-button">
      <router-link to="/" class="btn-back">← 返回首頁</router-link>
    </div>
    
    <div class="charts-grid">
      <div 
        v-for="(dataset, index) in datasets" 
        :key="index" 
        class="chart-wrapper"
        :class="{ 'selected': selectedDatasetIndex === index }"
        @click="selectDataset(index)"
      >
        <div class="chart-header">
          <h3 :style="{ color: dataset.color }">{{ dataset.label }}</h3>
          <div class="chart-actions">
            <button @click.stop="duplicateDataset(index)" class="btn btn-small">複製</button>
            <button @click.stop="removeDataset(index)" class="btn btn-small btn-danger" :disabled="datasets.length <= 1">刪除</button>
          </div>
        </div>
        <canvas 
          :ref="`radarCanvas_${index}`"
          width="400" 
          height="400"
          class="chart-canvas"
          @mousedown="(e) => onMouseDown(e, index)"
          @mousemove="(e) => onMouseMove(e, index)"
          @mouseup="() => onMouseUp(index)"
          @mouseleave="() => onMouseLeave(index)"
        ></canvas>
        <div class="chart-stats">
          <span>平均: {{ getAverage(dataset.data).toFixed(1) }}</span>
          <span>最大: {{ Math.max(...dataset.data) }}</span>
          <span>最小: {{ Math.min(...dataset.data) }}</span>
        </div>
      </div>
    </div>
    
    <div class="controls">
      <button @click="drawAllCharts" class="btn">重繪所有圖表</button>
      <button @click="addRandomDataset" class="btn">增加隨機數據集</button>
      <button @click="toggleFill" class="btn">{{ showFill ? '隱藏' : '顯示' }}填充</button>
      <button @click="toggleAnimation" class="btn">{{ isAnimated ? '關閉' : '開啟' }}動畫</button>
      <button @click="clearCanvas" class="btn clear">重置所有圖表</button>
    </div>
    
    <div class="drag-info">
      <p><strong>拖拉功能：</strong>點擊任意圖表中的數據點來調整其數值！</p>
      <ul>
        <li>多圖支援：每個角色都有獨立的雷達圖</li>
        <li>拖拉調整：靠近中心=數值降低，遠離中心=數值增加</li>
        <li>選中狀態：點擊圖表邊框來選中該角色進行編輯</li>
        <li>視覺回饋：拖拉時會顯示綠色邊框和即時數值</li>
      </ul>
    </div>
    
    <div class="data-controls">
      <h3>編輯數據集</h3>
      <div class="dataset-selector">
        <label>選擇數據集:</label>
        <select v-model="selectedDatasetIndex">
          <option v-for="(dataset, index) in datasets" :key="index" :value="index">
            {{ dataset.label }}
          </option>
        </select>
      </div>
      
      <div v-if="selectedDataset" class="dataset-editor">
        <div class="input-group">
          <label>數據集名稱:</label>
          <input v-model="selectedDataset.label" type="text">
        </div>
        <div class="input-group">
          <label>顏色:</label>
          <input v-model="selectedDataset.color" type="color" @input="drawAllCharts">
        </div>
        
        <div class="attributes-editor">
          <h4>屬性值 (0-100):</h4>
          <div class="attribute-inputs">
            <div v-for="(attr, index) in attributes" :key="index" class="attribute-input">
              <label>{{ attr }}:</label>
              <input 
                v-model.number="selectedDataset.data[index]" 
                type="range" 
                min="0" 
                max="100" 
                @input="drawAllCharts"
              >
              <span class="value">{{ selectedDataset.data[index] }}</span>
            </div>
          </div>
        </div>
      </div>
      
      <div class="add-dataset">
        <div class="input-group">
          <label>新數據集名稱:</label>
          <input v-model="newDatasetName" type="text" placeholder="輸入名稱" @keyup.enter="addCustomDataset">
        </div>
        <button @click="addCustomDataset" class="btn">新增數據集</button>
      </div>
    </div>
    
    <div class="legend">
      <h3>圖例</h3>
      <div class="legend-items">
        <div v-for="(dataset, index) in datasets" :key="index" class="legend-item">
          <div class="color-box" :style="{ backgroundColor: dataset.color }"></div>
          <span class="label">{{ dataset.label }}</span>
          <div class="stats">
            <span>平均: {{ getAverage(dataset.data).toFixed(1) }}</span>
            <span>最大: {{ Math.max(...dataset.data) }}</span>
            <span>最小: {{ Math.min(...dataset.data) }}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'RadarChartTest',
  data() {
    return {
      attributes: ['攻擊力', '防禦力', '速度', '技能', '經驗', '智慧'],
      datasets: [
        {
          label: '戰士',
          data: [90, 85, 60, 70, 80, 50],
          color: '#FF6384'
        },
        {
          label: '法師',
          data: [60, 40, 75, 95, 85, 90],
          color: '#36A2EB'
        },
        {
          label: '弓箭手',
          data: [75, 60, 90, 80, 70, 65],
          color: '#FFCE56'
        }
      ],
      selectedDatasetIndex: 0,
      newDatasetName: '',
      showFill: true,
      isAnimated: false,
      animationFrames: {},
      dragStates: {}
    }
  },
  computed: {
    selectedDataset() {
      return this.datasets[this.selectedDatasetIndex];
    }
  },
  mounted() {
    // 為每個數據集初始化拖拉狀態
    this.datasets.forEach((dataset, index) => {
      this.dragStates[index] = {
        isDragging: false,
        dragAttributeIndex: -1
      };
    });
    
    this.$nextTick(() => {
      this.drawAllCharts();
    });
  },
  beforeUnmount() {
    Object.values(this.animationFrames).forEach(frame => {
      if (frame) cancelAnimationFrame(frame);
    });
  },
  methods: {
    drawAllCharts() {
      // 確保所有數據集都有對應的拖曳狀態
      this.datasets.forEach((dataset, index) => {
        if (!this.dragStates[index]) {
          this.dragStates[index] = {
            isDragging: false,
            dragAttributeIndex: -1
          };
        }
      });
      
      this.datasets.forEach((dataset, index) => {
        this.drawRadarChart(index);
      });
    },
    
    drawRadarChart(datasetIndex, animationProgress = 1) {
      const canvas = this.$refs[`radarCanvas_${datasetIndex}`]?.[0];
      if (!canvas) return;
      
      const ctx = canvas.getContext('2d');
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      const centerX = canvas.width / 2;
      const centerY = canvas.height / 2;
      const radius = Math.min(centerX, centerY) - 60;
      const angleStep = (2 * Math.PI) / this.attributes.length;
      
      // 繪製背景網格
      this.drawRadarGrid(ctx, centerX, centerY, radius, angleStep);
      
      // 繪製單個數據集
      const dataset = this.datasets[datasetIndex];
      this.drawDataset(ctx, dataset, datasetIndex, centerX, centerY, radius, angleStep, animationProgress);
      
      // 繪製屬性標籤
      this.drawLabels(ctx, centerX, centerY, radius, angleStep);
    },
    
    drawRadarGrid(ctx, centerX, centerY, radius, angleStep) {
      ctx.strokeStyle = '#e0e0e0';
      ctx.lineWidth = 1;
      
      // 繪製同心圓
      for (let i = 1; i <= 5; i++) {
        const currentRadius = (radius * i) / 5;
        ctx.beginPath();
        ctx.arc(centerX, centerY, currentRadius, 0, 2 * Math.PI);
        ctx.stroke();
        
        // 繪製百分比標籤
        ctx.fillStyle = '#999';
        ctx.font = '12px Arial';
        ctx.textAlign = 'center';
        ctx.fillText(`${i * 20}%`, centerX + currentRadius + 10, centerY - 5);
      }
      
      // 繪製放射線
      for (let i = 0; i < this.attributes.length; i++) {
        const angle = i * angleStep - Math.PI / 2;
        const x = centerX + Math.cos(angle) * radius;
        const y = centerY + Math.sin(angle) * radius;
        
        ctx.beginPath();
        ctx.moveTo(centerX, centerY);
        ctx.lineTo(x, y);
        ctx.stroke();
      }
    },
    
    drawDataset(ctx, dataset, datasetIndex, centerX, centerY, radius, angleStep, animationProgress) {
      const points = [];
      const dragState = this.dragStates[datasetIndex] || {};
      
      // 計算所有點的座標
      for (let i = 0; i < this.attributes.length; i++) {
        const angle = i * angleStep - Math.PI / 2;
        const value = dataset.data[i] * animationProgress;
        const distance = (value / 100) * radius;
        const x = centerX + Math.cos(angle) * distance;
        const y = centerY + Math.sin(angle) * distance;
        points.push({ x, y });
      }
      
      // 繪製填充區域
      if (this.showFill) {
        ctx.beginPath();
        points.forEach((point, index) => {
          if (index === 0) {
            ctx.moveTo(point.x, point.y);
          } else {
            ctx.lineTo(point.x, point.y);
          }
        });
        ctx.closePath();
        
        // 設置填充顏色（透明）
        ctx.fillStyle = dataset.color + '40';
        ctx.fill();
      }
      
      // 繪製邊界線
      ctx.beginPath();
      points.forEach((point, index) => {
        if (index === 0) {
          ctx.moveTo(point.x, point.y);
        } else {
          ctx.lineTo(point.x, point.y);
        }
      });
      ctx.closePath();
      
      ctx.strokeStyle = dataset.color;
      ctx.lineWidth = 3;
      ctx.stroke();
      
      // 繪製數據點
      points.forEach((point, index) => {
        ctx.beginPath();
        ctx.arc(point.x, point.y, 8, 0, 2 * Math.PI);
        ctx.fillStyle = dataset.color;
        ctx.fill();
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 2;
        ctx.stroke();
        
        // 如果正在拖拉這個點，給它特殊的視覺效果
        if (dragState.isDragging && dragState.dragAttributeIndex === index) {
          ctx.beginPath();
          ctx.arc(point.x, point.y, 12, 0, 2 * Math.PI);
          ctx.strokeStyle = '#00FF00';
          ctx.lineWidth = 4;
          ctx.stroke();
        }
        
        // 如果這是當前選中的數據集，給數據點加上額外的邊框
        if (datasetIndex === this.selectedDatasetIndex) {
          ctx.beginPath();
          ctx.arc(point.x, point.y, 10, 0, 2 * Math.PI);
          ctx.strokeStyle = dataset.color;
          ctx.lineWidth = 1;
          ctx.stroke();
        }
        
        // 顯示數值
        ctx.fillStyle = '#333';
        ctx.font = 'bold 12px Arial';
        ctx.textAlign = 'center';
        const value = Math.round(dataset.data[index] * animationProgress);
        ctx.fillText(value, point.x, point.y - 15);
      });
    },
    
    drawLabels(ctx, centerX, centerY, radius, angleStep) {
      ctx.fillStyle = '#333';
      ctx.font = 'bold 14px Arial';
      
      this.attributes.forEach((attr, index) => {
        const angle = index * angleStep - Math.PI / 2;
        const labelRadius = radius + 30;
        const x = centerX + Math.cos(angle) * labelRadius;
        const y = centerY + Math.sin(angle) * labelRadius;
        
        // 調整文字對齊
        if (Math.cos(angle) > 0.1) {
          ctx.textAlign = 'left';
        } else if (Math.cos(angle) < -0.1) {
          ctx.textAlign = 'right';
        } else {
          ctx.textAlign = 'center';
        }
        
        ctx.fillText(attr, x, y + 5);
      });
    },
    
    addRandomDataset() {
      const colors = ['#4BC0C0', '#9966FF', '#FF9F40', '#FF6384', '#36A2EB', '#FFCE56', '#E74C3C', '#8E44AD', '#F39C12'];
      const usedColors = this.datasets.map(d => d.color);
      const availableColors = colors.filter(c => !usedColors.includes(c));
      
      if (availableColors.length === 0 && this.datasets.length < 15) {
        availableColors.push(`hsl(${Math.random() * 360}, 70%, 50%)`);
      }
      
      if (availableColors.length > 0) {
        const randomData = Array.from({ length: this.attributes.length }, 
          () => Math.floor(Math.random() * 81) + 20
        );
        
        const names = ['盜賊', '牧師', '巫師', '騎士', '忍者', '狂戰士', '薩滿', '獵人', '德魯伊', '聖騎士', '死靈法師', '元素師'];
        const usedNames = this.datasets.map(d => d.label);
        const availableNames = names.filter(n => !usedNames.includes(n));
        const name = availableNames.length > 0 ? 
          availableNames[Math.floor(Math.random() * availableNames.length)] : 
          `角色${this.datasets.length + 1}`;
        
        const newDataset = {
          label: name,
          data: randomData,
          color: availableColors[0]
        };
        
        this.datasets.push(newDataset);
        this.selectedDatasetIndex = this.datasets.length - 1;
        
        // 為新圖表初始化拖拉狀態
        this.dragStates[this.datasets.length - 1] = {
          isDragging: false,
          dragAttributeIndex: -1
        };
        
        this.$nextTick(() => {
          if (this.isAnimated) {
            this.animateChart(this.datasets.length - 1);
          } else {
            this.drawRadarChart(this.datasets.length - 1);
          }
        });
      }
    },
    
    selectDataset(index) {
      this.selectedDatasetIndex = index;
    },
    
    duplicateDataset(index) {
      const originalDataset = this.datasets[index];
      const colors = ['#4BC0C0', '#9966FF', '#FF9F40', '#FF6384', '#36A2EB', '#FFCE56', '#E74C3C', '#8E44AD', '#F39C12'];
      const usedColors = this.datasets.map(d => d.color);
      const availableColors = colors.filter(c => !usedColors.includes(c));
      const newColor = availableColors.length > 0 ? availableColors[0] : `hsl(${Math.random() * 360}, 70%, 50%)`;
      
      const newDataset = {
        label: originalDataset.label + ' 複製',
        data: [...originalDataset.data],
        color: newColor
      };
      
      this.datasets.push(newDataset);
      this.selectedDatasetIndex = this.datasets.length - 1;
      
      // 為新圖表初始化拖拉狀態
      this.dragStates[this.datasets.length - 1] = {
        isDragging: false,
        dragAttributeIndex: -1
      };
      
      this.$nextTick(() => {
        this.drawRadarChart(this.datasets.length - 1);
      });
    },
    
    addCustomDataset() {
      if (this.newDatasetName.trim()) {
        const colors = ['#4BC0C0', '#9966FF', '#FF9F40', '#E74C3C', '#8E44AD', '#F39C12'];
        const usedColors = this.datasets.map(d => d.color);
        const availableColors = colors.filter(c => !usedColors.includes(c));
        const color = availableColors.length > 0 ? availableColors[0] : `hsl(${Math.random() * 360}, 70%, 50%)`;
        
        this.datasets.push({
          label: this.newDatasetName.trim(),
          data: Array(this.attributes.length).fill(50),
          color: color
        });
        
        this.selectedDatasetIndex = this.datasets.length - 1;
        this.newDatasetName = '';
        
        // 為新圖表初始化拖拉狀態
        this.dragStates[this.datasets.length - 1] = {
          isDragging: false,
          dragAttributeIndex: -1
        };
        
        this.$nextTick(() => {
          this.drawRadarChart(this.datasets.length - 1);
        });
      }
    },
    
    removeDataset(index) {
      if (this.datasets.length > 1) {
        this.datasets.splice(index, 1);
        this.$delete(this.dragStates, index);
        
        // 重新索引拖拉狀態
        const newDragStates = {};
        Object.keys(this.dragStates).forEach(key => {
          const keyIndex = parseInt(key);
          if (keyIndex > index) {
            newDragStates[keyIndex - 1] = this.dragStates[key];
          } else if (keyIndex < index) {
            newDragStates[keyIndex] = this.dragStates[key];
          }
        });
        this.dragStates = newDragStates;
        
        if (this.selectedDatasetIndex >= this.datasets.length) {
          this.selectedDatasetIndex = this.datasets.length - 1;
        }
        this.$nextTick(() => {
          this.drawAllCharts();
        });
      }
    },
    
    toggleFill() {
      this.showFill = !this.showFill;
      this.drawAllCharts();
    },
    
    toggleAnimation() {
      this.isAnimated = !this.isAnimated;
      if (this.isAnimated) {
        this.datasets.forEach((dataset, index) => {
          this.animateChart(index);
        });
      } else {
        this.drawAllCharts();
      }
    },
    
    animateChart(datasetIndex) {
      if (!this.isAnimated) {
        this.drawRadarChart(datasetIndex);
        return;
      }
      
      let startTime = null;
      const duration = 1500;
      
      const animate = (currentTime) => {
        if (!startTime) startTime = currentTime;
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        
        const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
        
        this.drawRadarChart(datasetIndex, easeOutCubic(progress));
        
        if (progress < 1) {
          this.animationFrames[datasetIndex] = requestAnimationFrame(animate);
        }
      };
      
      this.animationFrames[datasetIndex] = requestAnimationFrame(animate);
    },
    
    getAverage(data) {
      return data.reduce((sum, value) => sum + value, 0) / data.length;
    },
    
    clearCanvas() {
      this.datasets = [{
        label: '新角色',
        data: Array(this.attributes.length).fill(50),
        color: '#FF6384'
      }];
      this.selectedDatasetIndex = 0;
      this.dragStates = {
        0: {
          isDragging: false,
          dragAttributeIndex: -1
        }
      };
      this.$nextTick(() => {
        this.drawAllCharts();
      });
    },
    
    onMouseDown(event, datasetIndex) {
      const canvas = this.$refs[`radarCanvas_${datasetIndex}`]?.[0];
      if (!canvas) return;
      
      const rect = canvas.getBoundingClientRect();
      const mouseX = event.clientX - rect.left;
      const mouseY = event.clientY - rect.top;
      
      const centerX = canvas.width / 2;
      const centerY = canvas.height / 2;
      const radius = Math.min(centerX, centerY) - 60;
      const angleStep = (2 * Math.PI) / this.attributes.length;
      
      const dataset = this.datasets[datasetIndex];
      
      // 檢查是否點擊到某個數據點
      for (let attributeIndex = 0; attributeIndex < dataset.data.length; attributeIndex++) {
        const value = dataset.data[attributeIndex];
        const angle = attributeIndex * angleStep - Math.PI / 2;
        const distance = (value / 100) * radius;
        const x = centerX + Math.cos(angle) * distance;
        const y = centerY + Math.sin(angle) * distance;
        
        const clickDistance = Math.sqrt((mouseX - x) ** 2 + (mouseY - y) ** 2);
        
        if (clickDistance <= 12) {
          if (!this.dragStates[datasetIndex]) {
            this.dragStates[datasetIndex] = {
              isDragging: false,
              dragAttributeIndex: -1
            };
          }
          
          this.dragStates[datasetIndex].isDragging = true;
          this.dragStates[datasetIndex].dragAttributeIndex = attributeIndex;
          this.selectedDatasetIndex = datasetIndex;
          canvas.style.cursor = 'grabbing';
          
          // 添加調試信息
        //   console.log(`開始拖曳 - 數據集 ${datasetIndex}, 屬性 ${attributeIndex}, 當前值 ${dataset.data[attributeIndex]}`);
        //   break;
        }
      }
    },
    
    onMouseMove(event, datasetIndex) {
      const canvas = this.$refs[`radarCanvas_${datasetIndex}`]?.[0];
      if (!canvas) return;
      
      const rect = canvas.getBoundingClientRect();
      const mouseX = event.clientX - rect.left;
      const mouseY = event.clientY - rect.top;
      
      const dragState = this.dragStates[datasetIndex];
      
      if (dragState && dragState.isDragging && dragState.dragAttributeIndex !== -1) {
        const centerX = canvas.width / 2;
        const centerY = canvas.height / 2;
        const radius = Math.min(centerX, centerY) - 60;
        
        const mouseDistance = Math.sqrt((mouseX - centerX) ** 2 + (mouseY - centerY) ** 2);
        const newValue = Math.max(0, Math.min(100, Math.round((mouseDistance / radius) * 100)));
        
        // 添加調試信息
        // console.log(`拖曳中 - 數據集 ${datasetIndex}, 屬性 ${dragState.dragAttributeIndex}, 新值 ${newValue}`);
        
        this.datasets[datasetIndex].data[dragState.dragAttributeIndex] = newValue;
        
        this.drawRadarChart(datasetIndex);
      } else {
        const centerX = canvas.width / 2;
        const centerY = canvas.height / 2;
        const radius = Math.min(centerX, centerY) - 60;
        const angleStep = (2 * Math.PI) / this.attributes.length;
        
        const dataset = this.datasets[datasetIndex];
        let overPoint = false;
        dataset.data.forEach((value, attributeIndex) => {
          const angle = attributeIndex * angleStep - Math.PI / 2;
          const distance = (value / 100) * radius;
          const x = centerX + Math.cos(angle) * distance;
          const y = centerY + Math.sin(angle) * distance;
          
          const clickDistance = Math.sqrt((mouseX - x) ** 2 + (mouseY - y) ** 2);
          
          if (clickDistance <= 12) {
            overPoint = true;
          }
        });
        
        canvas.style.cursor = overPoint ? 'grab' : 'default';
      }
    },
    
    onMouseUp(datasetIndex) {
      const dragState = this.dragStates[datasetIndex];
      if (dragState) {
        dragState.isDragging = false;
        dragState.dragAttributeIndex = -1;
      }
      const canvas = this.$refs[`radarCanvas_${datasetIndex}`]?.[0];
      if (canvas) {
        canvas.style.cursor = 'default';
      }
    },
    
    onMouseLeave(datasetIndex) {
      const dragState = this.dragStates[datasetIndex];
      if (dragState) {
        dragState.isDragging = false;
        dragState.dragAttributeIndex = -1;
      }
      const canvas = this.$refs[`radarCanvas_${datasetIndex}`]?.[0];
      if (canvas) {
        canvas.style.cursor = 'default';
      }
    }
  }
}
</script>

<style scoped>
.radar-chart-container {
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

.charts-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(350px, 1fr));
  gap: 30px;
  margin: 30px 0;
}

.chart-wrapper {
  background: white;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 4px 15px rgba(0,0,0,0.1);
  transition: all 0.3s ease;
  cursor: pointer;
  border: 3px solid transparent;
}

.chart-wrapper:hover {
  transform: translateY(-5px);
  box-shadow: 0 8px 25px rgba(0,0,0,0.15);
}

.chart-wrapper.selected {
  border-color: #9966FF;
  background: #f8f6ff;
}

.chart-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
}

.chart-header h3 {
  margin: 0;
  font-size: 18px;
  font-weight: bold;
}

.chart-actions {
  display: flex;
  gap: 8px;
}

.chart-canvas {
  border: 2px solid #ddd;
  border-radius: 8px;
  background: white;
  width: 100%;
  max-width: 400px;
  height: auto;
}

.chart-stats {
  margin-top: 10px;
  display: flex;
  justify-content: space-around;
  font-size: 12px;
  color: #666;
}

.controls {
  margin: 30px 0;
  text-align: center;
}

.btn {
  margin: 0 8px 8px 0;
  padding: 12px 20px;
  background: #9966FF;
  color: white;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-size: 14px;
  font-weight: bold;
  transition: background 0.3s ease;
}

.btn:hover {
  background: #8552d8;
}

.btn-small {
  padding: 6px 12px;
  font-size: 12px;
}

.btn-danger {
  background: #f44336;
}

.btn-danger:hover {
  background: #d32f2f;
}

.btn.clear {
  background: #f44336;
}

.btn.clear:hover {
  background: #d32f2f;
}

.drag-info {
  margin: 20px 0;
  padding: 15px;
  background: #e8f4fd;
  border-radius: 8px;
  text-align: left;
}

.drag-info p {
  margin: 0 0 10px 0;
  color: #2c3e50;
  font-size: 14px;
  font-weight: bold;
}

.drag-info ul {
  margin: 0;
  padding-left: 20px;
  color: #555;
  font-size: 13px;
}

.drag-info li {
  margin-bottom: 5px;
}

.data-controls {
  margin: 30px 0;
  padding: 25px;
  background: #f8f9fa;
  border-radius: 8px;
  text-align: left;
}

.data-controls h3 {
  margin-top: 0;
  color: #333;
  text-align: center;
}

.dataset-selector {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 20px;
  justify-content: center;
}

.dataset-editor {
  background: white;
  padding: 20px;
  border-radius: 6px;
  margin-bottom: 20px;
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
  min-width: 120px;
}

.input-group input, .input-group select {
  padding: 8px 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 14px;
}

.attributes-editor h4 {
  color: #333;
  margin-bottom: 15px;
}

.attribute-inputs {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 15px;
}

.attribute-input {
  display: flex;
  align-items: center;
  gap: 10px;
}

.attribute-input label {
  min-width: 60px;
  font-size: 13px;
}

.attribute-input input[type="range"] {
  flex: 1;
}

.value {
  min-width: 30px;
  font-weight: bold;
  color: #666;
}

.add-dataset {
  background: white;
  padding: 15px;
  border-radius: 6px;
  display: flex;
  align-items: center;
  gap: 15px;
  justify-content: center;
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
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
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

.stats {
  display: flex;
  flex-direction: column;
  gap: 2px;
  font-size: 12px;
  color: #666;
}

/* 響應式設計 */
@media (max-width: 768px) {
  .charts-grid {
    grid-template-columns: 1fr;
  }
  
  .chart-wrapper {
    padding: 15px;
  }
  
  .chart-canvas {
    width: 100%;
    height: auto;
  }
}
</style>
