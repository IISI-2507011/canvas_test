<template>
  <div class="signature-demo">
    <h2>Canvas 手寫簽名板範例</h2>
    <canvas ref="signCanvas" width="400" height="200" class="sign-canvas"
      @mousedown="startDraw" @mousemove="draw" @mouseup="endDraw" @mouseleave="endDraw"></canvas>
    <div class="btns">
      <button @click="clearCanvas">清除簽名</button>
    </div>
  </div>
</template>

<script>
export default {
  name: 'SignatureDemo',
  data() {
    return {
      drawing: false,
      lastX: 0,
      lastY: 0,
    };
  },
  methods: {
    startDraw(e) {
      this.drawing = true;
      const rect = this.$refs.signCanvas.getBoundingClientRect();
      this.lastX = e.clientX - rect.left;
      this.lastY = e.clientY - rect.top;
    },
    draw(e) {
      if (!this.drawing) return;
      const ctx = this.$refs.signCanvas.getContext('2d');
      const rect = this.$refs.signCanvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      ctx.strokeStyle = '#222';
      ctx.lineWidth = 2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(this.lastX, this.lastY);
      ctx.lineTo(x, y);
      ctx.stroke();
      this.lastX = x;
      this.lastY = y;
    },
    endDraw() {
      this.drawing = false;
    },
    clearCanvas() {
      const ctx = this.$refs.signCanvas.getContext('2d');
      ctx.clearRect(0, 0, 400, 200);
    },
  },
};
</script>

<style scoped>
.signature-demo {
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
