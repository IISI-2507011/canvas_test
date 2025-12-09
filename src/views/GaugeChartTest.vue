<template>
  <div class="gauge-chart-container">
    <h1>Canvas 儀表板圖測試</h1>
    <div class="back-button">
      <router-link to="/" class="btn-back">← 返回首頁</router-link>
    </div>
    
    <div class="gauges-grid">
      <div v-for="(gauge, index) in gauges" :key="index" class="gauge-wrapper">
        <div class="gauge-header">
          <h3>{{ gauge.title }}</h3>
          <div class="gauge-actions">
            <button @click="randomizeValue(index)" class="btn btn-small">隨機值</button>
            <button @click="removeGauge(index)" class="btn btn-small btn-danger" :disabled="gauges.length <= 1">刪除</button>
          </div>
        </div>
        <canvas 
          :ref="`gaugeCanvas_${index}`"
          width="300" 
          height="300"
          class="gauge-canvas"
          @mousedown="(e) => onMouseDown(e, index)"
          @mousemove="(e) => onMouseMove(e, index)"
          @mouseup="() => onMouseUp(index)"
          @mouseleave="() => onMouseLeave(index)"
        ></canvas>
        <div class="gauge-controls">
          <div class="value-control">
            <label>數值: </label>
            <input 
              v-model.number="gauge.value" 
              type="range" 
              :min="gauge.min" 
              :max="gauge.max" 
              :step="(gauge.max - gauge.min) / 100"
              @input="updateGauge(index)"
            >
            <span class="value-display">{{ gauge.value.toFixed(1) }}</span>
          </div>
          <div class="gauge-info">
            <span>範圍: {{ gauge.min }} - {{ gauge.max }}</span>
            <span>單位: {{ gauge.unit }}</span>
            <span :class="'status-' + getStatus(gauge)">{{ getStatusText(gauge) }}</span>
          </div>
        </div>
      </div>
    </div>
    
    <div class="controls">
      <button @click="drawAllGauges" class="btn">重繪所有儀表</button>
      <button @click="addRandomGauge" class="btn">新增隨機儀表</button>
      <button @click="toggleAnimation" class="btn">{{ showAnimation ? '關閉' : '開啟' }}動畫</button>
      <button @click="startAutoUpdate" class="btn" :disabled="autoUpdateRunning">自動更新</button>
      <button @click="stopAutoUpdate" class="btn" :disabled="!autoUpdateRunning">停止更新</button>
      <button @click="resetGauges" class="btn clear">重置所有</button>
    </div>
    
    <div class="data-controls">
      <div class="gauge-creator">
        <h3>新增儀表板</h3>
        <div class="input-group">
          <label>標題:</label>
          <input v-model="newGauge.title" type="text" placeholder="儀表板標題">
        </div>
        <div class="input-group">
          <label>最小值:</label>
          <input v-model.number="newGauge.min" type="number" placeholder="最小值">
        </div>
        <div class="input-group">
          <label>最大值:</label>
          <input v-model.number="newGauge.max" type="number" placeholder="最大值">
        </div>
        <div class="input-group">
          <label>當前值:</label>
          <input v-model.number="newGauge.value" type="number" placeholder="當前值">
        </div>
        <div class="input-group">
          <label>單位:</label>
          <input v-model="newGauge.unit" type="text" placeholder="單位">
        </div>
        <div class="input-group">
          <label>類型:</label>
          <select v-model="newGauge.type">
            <option value="speed">速度計</option>
            <option value="progress">進度表</option>
            <option value="temperature">溫度計</option>
            <option value="pressure">壓力表</option>
            <option value="battery">電量表</option>
          </select>
        </div>
        <button @click="addCustomGauge" class="btn">新增儀表板</button>
      </div>
      
      <div class="gauge-stats">
        <h3>統計資訊</h3>
        <div class="stats-grid">
          <div class="stat-item">
            <label>儀表總數:</label>
            <span>{{ gauges.length }}</span>
          </div>
          <div class="stat-item">
            <label>平均值:</label>
            <span>{{ getAverageValue().toFixed(1) }}</span>
          </div>
          <div class="stat-item">
            <label>最高值:</label>
            <span>{{ getHighestValue().toFixed(1) }}</span>
          </div>
          <div class="stat-item">
            <label>最低值:</label>
            <span>{{ getLowestValue().toFixed(1) }}</span>
          </div>
          <div class="stat-item">
            <label>正常狀態:</label>
            <span>{{ getNormalCount() }}/{{ gauges.length }}</span>
          </div>
        </div>
      </div>
    </div>
    
    <div class="info">
      <p><strong>儀表板圖說明：</strong></p>
      <ul>
        <li>直觀顯示單一指標的當前狀態和進度</li>
        <li>支援多種類型：速度計、進度表、溫度計等</li>
        <li>顏色編碼：綠色(正常)、黃色(警告)、紅色(危險)</li>
        <li>實時數值更新和動畫效果</li>
        <li>可自定義範圍、單位和警告閾值</li>
        <li>適用於儀表板監控、KPI 展示、設備狀態等</li>
      </ul>
    </div>
  </div>
</template>

<script>
export default {
  name: 'GaugeChartTest',
  data() {
    return {
      gauges: [
        {
          title: 'CPU 使用率',
          value: 45,
          min: 0,
          max: 100,
          unit: '%',
          type: 'progress',
          warningThreshold: 70,
          dangerThreshold: 90
        },
        {
          title: '網路速度',
          value: 85,
          min: 0,
          max: 200,
          unit: 'Mbps',
          type: 'speed',
          warningThreshold: 150,
          dangerThreshold: 180
        },
        {
          title: '記憶體使用',
          value: 62,
          min: 0,
          max: 100,
          unit: '%',
          type: 'progress',
          warningThreshold: 75,
          dangerThreshold: 90
        }
      ],
      newGauge: {
        title: '',
        min: 0,
        max: 100,
        value: 50,
        unit: '%',
        type: 'progress'
      },
      showAnimation: true,
      autoUpdateRunning: false,
      autoUpdateInterval: null,
      dragStates: {}  // 儲存每個儀表板的拖拉狀態
    }
  },
  mounted() {
    this.drawAllGauges();
  },
  beforeUnmount() {
    this.stopAutoUpdate();
  },
  methods: {
    drawAllGauges() {
      this.$nextTick(() => {
        this.gauges.forEach((gauge, index) => {
          this.drawGauge(index);
        });
      });
    },
    
    updateGauge(index) {
      this.$nextTick(() => {
        this.drawGauge(index);
      });
    },
    
    drawGauge(index) {
      const canvas = this.$refs[`gaugeCanvas_${index}`]?.[0];
      if (!canvas) return;
      
      const gauge = this.gauges[index];
      // 直接渲染當前值
      this.renderGauge(canvas, gauge, 1, index);
    },
    
    animateGauge(canvas, gauge, index) {
      let startTime = null;
      const duration = 1500;
      const startValue = gauge.value; // 從當前值開始，而不是從 0 開始
      const targetValue = gauge.value;
      
      const animate = (currentTime) => {
        if (!startTime) startTime = currentTime;
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        
        const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
        const animatedValue = startValue + (targetValue - startValue) * easeOutCubic(progress);
        
        this.renderGauge(canvas, { ...gauge, value: animatedValue }, 1, index);
        
        if (progress < 1) {
          requestAnimationFrame(animate);
        }
      };
      
      requestAnimationFrame(animate);
    },
    
    renderGauge(canvas, gauge, progress = 1, index = 0) {
      const ctx = canvas.getContext('2d');
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      const centerX = canvas.width / 2;
      const centerY = canvas.height / 2 + 20;
      const radius = Math.min(centerX, centerY) - 20;
      
      // 繪製背景圓弧
      this.drawGaugeBackground(ctx, centerX, centerY, radius);
      
      // 繪製刻度
      this.drawGaugeScale(ctx, centerX, centerY, radius, gauge);
      
      // 繪製數值弧
      this.drawGaugeArc(ctx, centerX, centerY, radius, gauge, progress);
      
      // 繪製指針
      this.drawGaugeNeedle(ctx, centerX, centerY, radius, gauge);
      
      // 繪製中心圓
      this.drawGaugeCenter(ctx, centerX, centerY, index);
      
      // 繪製數值文字
      this.drawGaugeText(ctx, centerX, centerY, gauge);
    },
    
    drawGaugeBackground(ctx, centerX, centerY, radius) {
      // 外圈
      ctx.beginPath();
      ctx.arc(centerX, centerY, radius, Math.PI * 0.75, Math.PI * 2.25);
      ctx.strokeStyle = '#e0e0e0';
      ctx.lineWidth = 20;
      ctx.stroke();
      
      // 內圈
      ctx.beginPath();
      ctx.arc(centerX, centerY, radius - 30, Math.PI * 0.75, Math.PI * 2.25);
      ctx.strokeStyle = '#f5f5f5';
      ctx.lineWidth = 2;
      ctx.stroke();
    },
    
    drawGaugeScale(ctx, centerX, centerY, radius, gauge) {
      const steps = 10;
      const angleRange = Math.PI * 1.5; // 270度
      const startAngle = Math.PI * 0.75;
      
      ctx.fillStyle = '#666';
      ctx.font = '12px Arial';
      ctx.textAlign = 'center';
      
      for (let i = 0; i <= steps; i++) {
        const angle = startAngle + (angleRange * i) / steps;
        const value = gauge.min + ((gauge.max - gauge.min) * i) / steps;
        
        // 主刻度線
        const outerRadius = radius - 15;
        const innerRadius = radius - 25;
        const x1 = centerX + Math.cos(angle) * outerRadius;
        const y1 = centerY + Math.sin(angle) * outerRadius;
        const x2 = centerX + Math.cos(angle) * innerRadius;
        const y2 = centerY + Math.sin(angle) * innerRadius;
        
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.strokeStyle = '#333';
        ctx.lineWidth = 2;
        ctx.stroke();
        
        // 刻度數值
        const textRadius = radius - 35;
        const textX = centerX + Math.cos(angle) * textRadius;
        const textY = centerY + Math.sin(angle) * textRadius + 4;
        ctx.fillText(Math.round(value), textX, textY);
        
        // 小刻度線
        if (i < steps) {
          for (let j = 1; j < 5; j++) {
            const subAngle = angle + (angleRange / steps / 5) * j;
            const subX1 = centerX + Math.cos(subAngle) * (radius - 15);
            const subY1 = centerY + Math.sin(subAngle) * (radius - 15);
            const subX2 = centerX + Math.cos(subAngle) * (radius - 20);
            const subY2 = centerY + Math.sin(subAngle) * (radius - 20);
            
            ctx.beginPath();
            ctx.moveTo(subX1, subY1);
            ctx.lineTo(subX2, subY2);
            ctx.strokeStyle = '#999';
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }
      }
    },
    
    drawGaugeArc(ctx, centerX, centerY, radius, gauge, progress) {
      const normalizedValue = (gauge.value - gauge.min) / (gauge.max - gauge.min);
      const angleRange = Math.PI * 1.5;
      const startAngle = Math.PI * 0.75;
      const endAngle = startAngle + angleRange * normalizedValue * progress;
      
      // 根據數值選擇顏色
      let color;
      if (gauge.value >= gauge.dangerThreshold) {
        color = '#F44336';
      } else if (gauge.value >= gauge.warningThreshold) {
        color = '#FF9800';
      } else {
        color = '#4CAF50';
      }
      
      // 繪製彩色弧線
      ctx.beginPath();
      ctx.arc(centerX, centerY, radius, startAngle, endAngle);
      ctx.strokeStyle = color;
      ctx.lineWidth = 20;
      ctx.lineCap = 'round';
      ctx.stroke();
      
      // 添加發光效果
      ctx.shadowColor = color;
      ctx.shadowBlur = 10;
      ctx.stroke();
      ctx.shadowBlur = 0;
    },
    
    drawGaugeNeedle(ctx, centerX, centerY, radius, gauge) {
      const normalizedValue = (gauge.value - gauge.min) / (gauge.max - gauge.min);
      const angleRange = Math.PI * 1.5;
      const startAngle = Math.PI * 0.75;
      const needleAngle = startAngle + angleRange * normalizedValue;
      
      const needleLength = radius - 40;
      const needleX = centerX + Math.cos(needleAngle) * needleLength;
      const needleY = centerY + Math.sin(needleAngle) * needleLength;
      
      // 繪製指針
      ctx.beginPath();
      ctx.moveTo(centerX, centerY);
      ctx.lineTo(needleX, needleY);
      ctx.strokeStyle = '#333';
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      ctx.stroke();
      
      // 指針尖端
      ctx.beginPath();
      ctx.arc(needleX, needleY, 3, 0, 2 * Math.PI);
      ctx.fillStyle = '#333';
      ctx.fill();
    },
    
    drawGaugeCenter(ctx, centerX, centerY, gaugeIndex) {
      const dragState = this.dragStates[gaugeIndex];
      
      // 中心圓
      ctx.beginPath();
      ctx.arc(centerX, centerY, 12, 0, 2 * Math.PI);
      ctx.fillStyle = '#333';
      ctx.fill();
      
      ctx.beginPath();
      ctx.arc(centerX, centerY, 8, 0, 2 * Math.PI);
      ctx.fillStyle = '#fff';
      ctx.fill();
      
      // 如果正在拖拉，給中心圓添加特殊效果
      if (dragState && dragState.isDragging) {
        ctx.beginPath();
        ctx.arc(centerX, centerY, 20, 0, 2 * Math.PI);
        ctx.strokeStyle = '#00FF00';
        ctx.lineWidth = 3;
        ctx.stroke();
      }
    },
    
    drawGaugeText(ctx, centerX, centerY, gauge) {
      // 數值
      ctx.fillStyle = '#333';
      ctx.font = 'bold 24px Arial';
      ctx.textAlign = 'center';
      ctx.fillText(gauge.value.toFixed(1), centerX, centerY + 50);
      
      // 單位
      ctx.font = '14px Arial';
      ctx.fillStyle = '#666';
      ctx.fillText(gauge.unit, centerX, centerY + 70);
    },
    
    addRandomGauge() {
      const types = ['speed', 'progress', 'temperature', 'pressure', 'battery'];
      const titles = ['磁碟使用率', '網路延遲', '溫度', '風扇轉速', '電池電量', '下載速度', '上傳速度', '負載平衡'];
      const units = ['%', 'ms', '°C', 'RPM', '%', 'MB/s', 'KB/s', '%'];
      
      const usedTitles = this.gauges.map(g => g.title);
      const availableTitles = titles.filter(t => !usedTitles.includes(t));
      
      if (availableTitles.length > 0) {
        const titleIndex = Math.floor(Math.random() * availableTitles.length);
        const title = availableTitles[titleIndex];
        const type = types[Math.floor(Math.random() * types.length)];
        
        let min, max, unit;
        switch (type) {
          case 'temperature':
            min = -10; max = 100; unit = '°C';
            break;
          case 'speed':
            min = 0; max = 300; unit = 'MB/s';
            break;
          case 'pressure':
            min = 0; max = 1000; unit = 'hPa';
            break;
          default:
            min = 0; max = 100; unit = '%';
        }
        
        const newGauge = {
          title: title,
          value: Math.random() * (max - min) + min,
          min: min,
          max: max,
          unit: unit,
          type: type,
          warningThreshold: min + (max - min) * 0.7,
          dangerThreshold: min + (max - min) * 0.9
        };
        
        this.gauges.push(newGauge);
        this.$nextTick(() => {
          this.drawGauge(this.gauges.length - 1);
        });
      }
    },
    
    addCustomGauge() {
      if (this.newGauge.title.trim()) {
        const gauge = {
          ...this.newGauge,
          title: this.newGauge.title.trim(),
          warningThreshold: this.newGauge.min + (this.newGauge.max - this.newGauge.min) * 0.7,
          dangerThreshold: this.newGauge.min + (this.newGauge.max - this.newGauge.min) * 0.9
        };
        
        this.gauges.push(gauge);
        this.newGauge = {
          title: '',
          min: 0,
          max: 100,
          value: 50,
          unit: '%',
          type: 'progress'
        };
        
        this.$nextTick(() => {
          this.drawGauge(this.gauges.length - 1);
        });
      }
    },
    
    removeGauge(index) {
      if (this.gauges.length > 1) {
        this.gauges.splice(index, 1);
      }
    },
    
    randomizeValue(index) {
      const gauge = this.gauges[index];
      gauge.value = Math.random() * (gauge.max - gauge.min) + gauge.min;
      this.updateGauge(index);
    },
    
    toggleAnimation() {
      this.showAnimation = !this.showAnimation;
    },
    
    startAutoUpdate() {
      this.autoUpdateRunning = true;
      this.autoUpdateInterval = setInterval(() => {
        this.gauges.forEach((gauge, index) => {
          // 隨機微調數值
          const change = (Math.random() - 0.5) * (gauge.max - gauge.min) * 0.1;
          gauge.value = Math.max(gauge.min, Math.min(gauge.max, gauge.value + change));
          this.updateGauge(index);
        });
      }, 2000);
    },
    
    stopAutoUpdate() {
      this.autoUpdateRunning = false;
      if (this.autoUpdateInterval) {
        clearInterval(this.autoUpdateInterval);
        this.autoUpdateInterval = null;
      }
    },
    
    resetGauges() {
      this.gauges = [
        {
          title: 'CPU 使用率',
          value: 45,
          min: 0,
          max: 100,
          unit: '%',
          type: 'progress',
          warningThreshold: 70,
          dangerThreshold: 90
        },
        {
          title: '記憶體使用率',
          value: 68,
          min: 0,
          max: 100,
          unit: '%',
          type: 'speedometer',
          warningThreshold: 75,
          dangerThreshold: 85
        },
        {
          title: '溫度',
          value: 42,
          min: 0,
          max: 100,
          unit: '°C',
          type: 'thermometer',
          warningThreshold: 60,
          dangerThreshold: 80
        }
      ];
      this.dragStates = {};
      this.drawAllGauges();
    },
    
    onMouseDown(event, gaugeIndex) {
      const canvas = this.$refs[`gaugeCanvas_${gaugeIndex}`]?.[0];
      if (!canvas) return;
      
      const rect = canvas.getBoundingClientRect();
      const mouseX = event.clientX - rect.left;
      const mouseY = event.clientY - rect.top;
      
      const centerX = canvas.width / 2;
      const centerY = canvas.height / 2;
      const distance = Math.sqrt((mouseX - centerX) ** 2 + (mouseY - centerY) ** 2);
      
      // 檢查是否點擊在儀表板範圍內
      if (distance <= 120) {
        // 初始化拖拉狀態
        if (!this.dragStates[gaugeIndex]) {
          this.dragStates[gaugeIndex] = {
            isDragging: false
          };
        }
        
        this.dragStates[gaugeIndex].isDragging = true;
        canvas.style.cursor = 'grabbing';
      }
    },
    
    onMouseMove(event, gaugeIndex) {
      const canvas = this.$refs[`gaugeCanvas_${gaugeIndex}`]?.[0];
      if (!canvas) return;
      
      const rect = canvas.getBoundingClientRect();
      const mouseX = event.clientX - rect.left;
      const mouseY = event.clientY - rect.top;
      
      const dragState = this.dragStates[gaugeIndex];
      
      if (dragState && dragState.isDragging) {
        const centerX = canvas.width / 2;
        const centerY = canvas.height / 2;
        
        // 計算角度
        const angle = Math.atan2(mouseY - centerY, mouseX - centerX);
        
        // 將角度轉換為儀表板範圍 (0.75π 到 2.25π)
        let normalizedAngle = angle + Math.PI * 0.25; // 調整基準角度
        if (normalizedAngle < 0) normalizedAngle += Math.PI * 2;
        
        // 限制在儀表板範圍內
        const minAngle = 0;
        const maxAngle = Math.PI * 1.5;
        normalizedAngle = Math.max(minAngle, Math.min(maxAngle, normalizedAngle));
        
        // 計算新的數值
        const gauge = this.gauges[gaugeIndex];
        const valueRatio = normalizedAngle / maxAngle;
        const newValue = gauge.min + (gauge.max - gauge.min) * valueRatio;
        
        // 更新數據
        gauge.value = Math.round(newValue * 10) / 10; // 保留一位小數
        
        this.drawGauge(gaugeIndex);
      } else {
        // 檢查滑鼠是否在儀表板範圍內
        const centerX = canvas.width / 2;
        const centerY = canvas.height / 2;
        const distance = Math.sqrt((mouseX - centerX) ** 2 + (mouseY - centerY) ** 2);
        
        canvas.style.cursor = distance <= 120 ? 'grab' : 'default';
      }
    },
    
    onMouseUp(gaugeIndex) {
      const dragState = this.dragStates[gaugeIndex];
      if (dragState) {
        dragState.isDragging = false;
      }
      const canvas = this.$refs[`gaugeCanvas_${gaugeIndex}`]?.[0];
      if (canvas) {
        canvas.style.cursor = 'default';
      }
      this.drawGauge(gaugeIndex);
    },
    
    onMouseLeave(gaugeIndex) {
      const dragState = this.dragStates[gaugeIndex];
      if (dragState) {
        dragState.isDragging = false;
      }
      const canvas = this.$refs[`gaugeCanvas_${gaugeIndex}`]?.[0];
      if (canvas) {
        canvas.style.cursor = 'default';
      }
      this.drawGauge(gaugeIndex);
    },
    
    getStatus(gauge) {
      if (gauge.value >= gauge.dangerThreshold) return 'danger';
      if (gauge.value >= gauge.warningThreshold) return 'warning';
      return 'normal';
    },
    
    getStatusText(gauge) {
      const status = this.getStatus(gauge);
      const statusTexts = {
        normal: '正常',
        warning: '警告',
        danger: '危險'
      };
      return statusTexts[status];
    },
    
    getAverageValue() {
      const sum = this.gauges.reduce((acc, gauge) => {
        const normalized = (gauge.value - gauge.min) / (gauge.max - gauge.min);
        return acc + normalized * 100;
      }, 0);
      return this.gauges.length > 0 ? sum / this.gauges.length : 0;
    },
    
    getHighestValue() {
      const highest = this.gauges.reduce((max, gauge) => {
        const normalized = (gauge.value - gauge.min) / (gauge.max - gauge.min) * 100;
        return Math.max(max, normalized);
      }, 0);
      return highest;
    },
    
    getLowestValue() {
      const lowest = this.gauges.reduce((min, gauge) => {
        const normalized = (gauge.value - gauge.min) / (gauge.max - gauge.min) * 100;
        return Math.min(min, normalized);
      }, 100);
      return lowest;
    },
    
    getNormalCount() {
      return this.gauges.filter(gauge => this.getStatus(gauge) === 'normal').length;
    }
  }
}
</script>

<style scoped>
.gauge-chart-container {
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

.gauges-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
  gap: 30px;
  margin: 30px 0;
}

.gauge-wrapper {
  background: white;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 4px 15px rgba(0,0,0,0.1);
  transition: transform 0.3s ease;
}

.gauge-wrapper:hover {
  transform: translateY(-5px);
}

.gauge-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
}

.gauge-header h3 {
  margin: 0;
  font-size: 18px;
  font-weight: bold;
  color: #333;
}

.gauge-actions {
  display: flex;
  gap: 8px;
}

.gauge-canvas {
  display: block;
  margin: 0 auto;
}

.gauge-controls {
  margin-top: 15px;
}

.value-control {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 10px;
}

.value-control label {
  font-weight: bold;
  color: #333;
  min-width: 50px;
}

.value-control input[type="range"] {
  flex: 1;
}

.value-display {
  min-width: 50px;
  font-weight: bold;
  color: #666;
  font-family: monospace;
}

.gauge-info {
  display: flex;
  justify-content: space-between;
  font-size: 12px;
  color: #666;
}

.status-normal { color: #4CAF50; font-weight: bold; }
.status-warning { color: #FF9800; font-weight: bold; }
.status-danger { color: #F44336; font-weight: bold; }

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

.btn:disabled {
  background: #ccc;
  cursor: not-allowed;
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

.data-controls {
  margin: 30px 0;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 30px;
}

.gauge-creator, .gauge-stats {
  padding: 20px;
  background: #f8f9fa;
  border-radius: 8px;
}

.gauge-creator h3, .gauge-stats h3 {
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

.stats-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 10px;
}

.stat-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 0;
  border-bottom: 1px solid #eee;
}

.stat-item label {
  font-weight: bold;
  color: #333;
}

.stat-item span {
  color: #666;
  font-family: monospace;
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
  .gauges-grid {
    grid-template-columns: 1fr;
  }
  
  .data-controls {
    grid-template-columns: 1fr;
  }
}
</style>
