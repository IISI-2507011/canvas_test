<template>
  <div class="smooth-signature-demo">
    <h2>手寫簽名板（平滑曲線）</h2>
    <canvas ref="signCanvas" width="400" height="200" class="sign-canvas"
      @mousedown="startDraw" @mousemove="draw" @mouseup="endDraw" @mouseleave="endDraw"></canvas>
    <div class="btns">
      <button @click="clearCanvas">清除簽名</button>
    </div>
  </div>
</template>
<script>
export default {
  name: 'SmoothSignatureDemo',
  data() {
    return {
      drawing: false,
      points: [],
    };
  },
  methods: {
    startDraw(e) {
      this.drawing = true;
      this.points = [];
      this.addPoint(e);
    },
    draw(e) {
      if (!this.drawing) return;
      this.addPoint(e);
      this.renderCurve();
    },
    endDraw() {
      this.drawing = false;
    },
    addPoint(e) {
      const rect = this.$refs.signCanvas.getBoundingClientRect();
      this.points.push({
        x: e.clientX - rect.left,
        y: e.clientY - rect.top
      });
    },
    renderCurve() {
      const ctx = this.$refs.signCanvas.getContext('2d');
      ctx.clearRect(0, 0, 400, 200);
      if (this.points.length < 2) return;
      ctx.strokeStyle = '#222';
      ctx.lineWidth = 2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(this.points[0].x, this.points[0].y);
      for (let i = 1; i < this.points.length - 2; i++) {
        const xc = (this.points[i].x + this.points[i + 1].x) / 2;
        const yc = (this.points[i].y + this.points[i + 1].y) / 2;
        ctx.quadraticCurveTo(this.points[i].x, this.points[i].y, xc, yc);
      }
      ctx.stroke();
    },
    clearCanvas() {
      const ctx = this.$refs.signCanvas.getContext('2d');
      ctx.clearRect(0, 0, 400, 200);
      this.points = [];
    },
  },
};
</script>
<style scoped>
.smooth-signature-demo {
  margin: 40px auto;
  width: 420px;
  text-align: center;
}
.sign-canvas {
  border: 2px solid #888;
  border-radius: 8px;
  background: #fff;
  cursor: crosshair;
}
.btns {
  margin-top: 10px;
}
</style>
