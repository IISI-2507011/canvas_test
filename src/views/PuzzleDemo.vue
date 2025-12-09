<template>
  <div class="puzzle-demo">
    <h2>互動式拼圖遊戲</h2>
    <canvas ref="puzzleCanvas" width="320" height="320" class="puzzle-canvas"
      @mousedown="startDrag" @mousemove="dragPiece" @mouseup="endDrag"></canvas>
    <div class="btns">
      <button @click="resetPuzzle">重置拼圖</button>
    </div>
  </div>
</template>
<script>
export default {
  name: 'PuzzleDemo',
  data() {
    return {
      pieces: [],
      dragging: null,
      offset: { x: 0, y: 0 },
    };
  },
  mounted() {
    this.initPuzzle();
    this.drawPuzzle();
  },
  methods: {
    initPuzzle() {
      // 2x2 拼圖
      this.pieces = [
        { x: 0, y: 0, correctX: 0, correctY: 0, color: '#FF6384' },
        { x: 160, y: 0, correctX: 160, correctY: 0, color: '#36A2EB' },
        { x: 0, y: 160, correctX: 0, correctY: 160, color: '#FFCE56' },
        { x: 160, y: 160, correctX: 160, correctY: 160, color: '#4BC0C0' }
      ];
      // 打亂
      for (const p of this.pieces) {
        p.x += Math.random() * 80 - 40;
        p.y += Math.random() * 80 - 40;
      }
    },
    drawPuzzle() {
      const ctx = this.$refs.puzzleCanvas.getContext('2d');
      ctx.clearRect(0, 0, 320, 320);
      for (const p of this.pieces) {
        ctx.fillStyle = p.color;
        ctx.fillRect(p.x, p.y, 160, 160);
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 4;
        ctx.strokeRect(p.x, p.y, 160, 160);
      }
    },
    startDrag(e) {
      const rect = this.$refs.puzzleCanvas.getBoundingClientRect();
      const mx = e.clientX - rect.left;
      const my = e.clientY - rect.top;
      for (let i = this.pieces.length - 1; i >= 0; i--) {
        const p = this.pieces[i];
        if (mx > p.x && mx < p.x + 160 && my > p.y && my < p.y + 160) {
          this.dragging = i;
          this.offset.x = mx - p.x;
          this.offset.y = my - p.y;
          break;
        }
      }
    },
    dragPiece(e) {
      if (this.dragging === null) return;
      const rect = this.$refs.puzzleCanvas.getBoundingClientRect();
      const mx = e.clientX - rect.left;
      const my = e.clientY - rect.top;
      const p = this.pieces[this.dragging];
      p.x = mx - this.offset.x;
      p.y = my - this.offset.y;
      this.drawPuzzle();
    },
    endDrag() {
      this.dragging = null;
      this.drawPuzzle();
    },
    resetPuzzle() {
      this.initPuzzle();
      this.drawPuzzle();
    },
  },
};
</script>
<style scoped>
.puzzle-demo {
  margin: 40px auto;
  width: 340px;
  text-align: center;
}
.puzzle-canvas {
  border: 2px solid #888;
  border-radius: 8px;
  background: #fff;
}
.btns {
  margin-top: 10px;
}
</style>
