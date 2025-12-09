<template>
  <div class="mouse-particle-demo">
    <h2>粒子跟隨滑鼠</h2>
    <canvas ref="particleCanvas" width="400" height="200" class="particle-canvas"
      @mousemove="moveMouse"></canvas>
  </div>
</template>
<script>
export default {
  name: 'MouseParticleDemo',
  data() {
    return {
      mouse: { x: 200, y: 100 },
      particles: [],
      animationId: null,
    };
  },
  mounted() {
    this.initParticles();
    this.animate();
  },
  beforeUnmount() {
    cancelAnimationFrame(this.animationId);
  },
  methods: {
    initParticles() {
      this.particles = Array.from({ length: 40 }, () => ({
        x: Math.random() * 400,
        y: Math.random() * 200,
        r: 3 + Math.random() * 2,
        color: `hsl(${Math.random() * 360}, 80%, 60%)`
      }));
    },
    moveMouse(e) {
      const rect = this.$refs.particleCanvas.getBoundingClientRect();
      this.mouse.x = e.clientX - rect.left;
      this.mouse.y = e.clientY - rect.top;
    },
    animate() {
      const ctx = this.$refs.particleCanvas.getContext('2d');
      ctx.clearRect(0, 0, 400, 200);
      for (const p of this.particles) {
        // 粒子往滑鼠靠近
        p.x += (this.mouse.x - p.x) * 0.05;
        p.y += (this.mouse.y - p.y) * 0.05;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.fill();
      }
      this.animationId = requestAnimationFrame(this.animate);
    },
  },
};
</script>
<style scoped>
.mouse-particle-demo {
  margin: 40px auto;
  width: 420px;
  text-align: center;
}
.particle-canvas {
  border: 2px solid #888;
  border-radius: 8px;
  background: #fff;
}
</style>
