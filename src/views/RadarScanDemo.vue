<template>
  <div class="radar-scan-demo">
    <h2>雷達掃描動畫</h2>
    <canvas ref="radarCanvas" width="300" height="300" class="radar-canvas"></canvas>
  </div>
</template>
<script>
export default {
  name: 'RadarScanDemo',
  data() {
    return {
      angle: 0,
      animationId: null,
    };
  },
  mounted() {
    this.animate();
  },
  beforeUnmount() {
    cancelAnimationFrame(this.animationId);
  },
  methods: {
    animate() {
      const ctx = this.$refs.radarCanvas.getContext('2d');
      ctx.clearRect(0, 0, 300, 300);
      // 畫圓
      ctx.beginPath();
      ctx.arc(150, 150, 120, 0, 2 * Math.PI);
      ctx.strokeStyle = '#42b983';
      ctx.lineWidth = 4;
      ctx.stroke();
      // 畫掃描扇形
      ctx.save();
      ctx.translate(150, 150);
      ctx.rotate(this.angle);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, 120, 0, Math.PI / 6);
      ctx.closePath();
      ctx.fillStyle = 'rgba(66,185,131,0.3)';
      ctx.fill();
      ctx.restore();
      this.angle += 0.03;
      this.animationId = requestAnimationFrame(this.animate);
    },
  },
};
</script>
<style scoped>
.radar-scan-demo {
  margin: 40px auto;
  width: 340px;
  text-align: center;
}
.radar-canvas {
  border: 2px solid #888;
  border-radius: 50%;
  background: #fff;
}
</style>
