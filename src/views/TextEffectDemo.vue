<template>
  <div class="text-effect-demo">
    <h2>Canvas 文字陰影與漸層特效</h2>
    <canvas ref="textCanvas" width="400" height="120" class="text-canvas"></canvas>
  </div>
</template>

<script>
export default {
  name: 'TextEffectDemo',
  mounted() {
    this.drawText();
  },
  methods: {
    drawText() {
      const ctx = this.$refs.textCanvas.getContext('2d');
      ctx.clearRect(0, 0, 400, 120);
      // 漸層
      const gradient = ctx.createLinearGradient(0, 0, 400, 0);
      gradient.addColorStop(0, '#a18cd1'); // 紫色
      gradient.addColorStop(1, '#fbc2eb'); // 粉紅色
      ctx.font = 'bold 48px Arial';
      ctx.fillStyle = gradient;
      ctx.shadowColor = '#888';
      ctx.shadowBlur = 8;
      ctx.shadowOffsetX = 4;
      ctx.shadowOffsetY = 4;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('Canvas 特效文字', 200, 60);
    },
  },
};
</script>

<style scoped>
.text-effect-demo {
  margin: 40px auto;
  width: 420px;
  text-align: center;
}
.text-canvas {
  border: 2px solid #888;
  border-radius: 8px;
  background: #fff;
}
</style>
