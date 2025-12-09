<template>
  <div class="circle-progress-demo">
    <h2>Canvas 動態圓形進度條</h2>
    <canvas ref="circleCanvas" width="200" height="200" class="circle-canvas"></canvas>
    <div class="btns">
      <button @click="startProgress">啟動動畫</button>
    </div>
  </div>
</template>

<script>
export default {
  name: 'CircleProgressDemo',
  data() {
    return {
      percent: 0,
      animationId: null,
    };
  },
  mounted() {
    this.drawCircle(0);
  },
  beforeUnmount() {
    cancelAnimationFrame(this.animationId);
  },
  methods: {
    drawCircle(percent) {
      const ctx = this.$refs.circleCanvas.getContext('2d');
      ctx.clearRect(0, 0, 200, 200);
      // 背景圓
      ctx.beginPath();
      ctx.arc(100, 100, 80, 0, 2 * Math.PI);
      ctx.strokeStyle = '#eee';
      ctx.lineWidth = 16;
      ctx.stroke();
      // 進度圓
      ctx.beginPath();
      ctx.arc(100, 100, 80, -Math.PI/2, -Math.PI/2 + 2 * Math.PI * percent);
      ctx.strokeStyle = '#42b983';
      ctx.lineWidth = 16;
      ctx.lineCap = 'round';
      ctx.stroke();
      // 百分比文字
      ctx.font = '32px Arial';
      ctx.fillStyle = '#333';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(Math.round(percent*100) + '%', 100, 100);
    },
    startProgress() {
      let start = null;
      const duration = 20000;
    //   const duration = 2000;
      const animate = (timestamp) => {
        if (!start) start = timestamp;
        const elapsed = timestamp - start;
        this.percent = Math.min(elapsed / duration, 1);
        this.drawCircle(this.percent);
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
.circle-progress-demo {
  margin: 40px auto;
  width: 240px;
  text-align: center;
}
.circle-canvas {
  border: 2px solid #888;
  border-radius: 50%;
  background: #fff;
}
.btns {
  margin-top: 10px;
}
</style>
