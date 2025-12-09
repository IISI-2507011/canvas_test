<template>
  <div class="wave-text-demo">
    <h2>文字波浪動畫</h2>
    <canvas ref="waveCanvas" width="400" height="120" class="wave-canvas"></canvas>
  </div>
</template>
<script>
export default {
  name: 'WaveTextDemo',
  data() {
    return {
      animationId: null,
      time: 0,
      text: 'Canvas 波浪文字',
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
      const ctx = this.$refs.waveCanvas.getContext('2d');
      ctx.clearRect(0, 0, 400, 120);
      ctx.font = 'bold 40px Arial';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      for (let i = 0; i < this.text.length; i++) {
        const char = this.text[i];
        const x = 40 + i * 32;
        const y = 60 + Math.sin(this.time + i * 0.5) * 18;
        ctx.fillStyle = '#a18cd1';
        ctx.fillText(char, x, y);
      }
      this.time += 0.08;
      this.animationId = requestAnimationFrame(this.animate);
    },
  },
};
</script>
<style scoped>
.wave-text-demo {
  margin: 40px auto;
  width: 420px;
  text-align: center;
}
.wave-canvas {
  border: 2px solid #888;
  border-radius: 8px;
  background: #fff;
}
</style>
