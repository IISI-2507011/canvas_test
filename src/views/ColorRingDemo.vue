<template>
  <div class="color-ring-demo">
    <h2>彩色圓環分段進度條</h2>
    <canvas ref="ringCanvas" width="220" height="220" class="ring-canvas"></canvas>
    <div class="btns">
      <button @click="startProgress">啟動動畫</button>
    </div>
  </div>
</template>
<script>
export default {
  name: 'ColorRingDemo',
  data() {
    return {
      percent: 0,
      animationId: null,
      segments: [
        { color: '#FF6384', value: 0.3 },
        { color: '#36A2EB', value: 0.4 },
        { color: '#FFCE56', value: 0.3 }
      ]
    };
  },
  mounted() {
    this.drawRing(0);
  },
  beforeUnmount() {
    cancelAnimationFrame(this.animationId);
  },
  methods: {
    drawRing(percent) {
      const ctx = this.$refs.ringCanvas.getContext('2d');
      ctx.clearRect(0, 0, 220, 220);
      let start = -Math.PI/2;
      for (const seg of this.segments) {
        const end = start + 2 * Math.PI * seg.value * percent;
        ctx.beginPath();
        ctx.arc(110, 110, 90, start, end);
        ctx.strokeStyle = seg.color;
        ctx.lineWidth = 18;
        ctx.lineCap = 'round';
        ctx.stroke();
        start = end;
      }
      ctx.font = '32px Arial';
      ctx.fillStyle = '#333';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(Math.round(percent*100) + '%', 110, 110);
    },
    startProgress() {
      let start = null;
      const duration = 2000;
      const animate = (timestamp) => {
        if (!start) start = timestamp;
        const elapsed = timestamp - start;
        this.percent = Math.min(elapsed / duration, 1);
        this.drawRing(this.percent);
        if (this.percent < 1) {
          this.animationId = requestAnimationFrame(animate);
        }
      };
      this.percent = 0;
      this.animationId = requestAnimationFrame(animate);
    },
  },
};
</script>
<style scoped>
.color-ring-demo {
  margin: 40px auto;
  width: 240px;
  text-align: center;
}
.ring-canvas {
  border: 2px solid #888;
  border-radius: 50%;
  background: #fff;
}
.btns {
  margin-top: 10px;
}
</style>
