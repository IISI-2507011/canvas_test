<template>
  <div class="polygon-demo">
    <h2>Canvas 多邊形繪製</h2>
    <label>邊數：<input type="number" v-model.number="sides" min="3" max="12" /></label>
    <canvas ref="polygonCanvas" width="300" height="300" class="polygon-canvas"></canvas>
    <div class="btns">
      <button @click="drawPolygon">繪製</button>
    </div>
  </div>
</template>

<script>
export default {
  name: 'PolygonDemo',
  data() {
    return {
      sides: 5,
    };
  },
  mounted() {
    this.drawPolygon();
  },
  methods: {
    drawPolygon() {
      const ctx = this.$refs.polygonCanvas.getContext('2d');
      ctx.clearRect(0, 0, 300, 300);
      const cx = 150, cy = 150, r = 100;
      ctx.beginPath();
      for (let i = 0; i < this.sides; i++) {
        const angle = (2 * Math.PI / this.sides) * i - Math.PI/2;
        const x = cx + r * Math.cos(angle);
        const y = cy + r * Math.sin(angle);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.strokeStyle = '#42b983';
      ctx.lineWidth = 4;
      ctx.stroke();
      ctx.fillStyle = 'rgba(66,185,131,0.15)';
      ctx.fill();
    },
  },
  watch: {
    sides() {
      this.drawPolygon();
    }
  }
};
</script>

<style scoped>
.polygon-demo {
  margin: 40px auto;
  width: 340px;
  text-align: center;
}
.polygon-canvas {
  border: 2px solid #888;
  border-radius: 8px;
  background: #fff;
}
.btns {
  margin-top: 10px;
}
</style>
