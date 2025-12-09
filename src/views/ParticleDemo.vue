<template>
  <div class="particle-demo">
    <h2>Canvas 動態粒子動畫範例</h2>
    <canvas ref="particleCanvas" width="400" height="200" class="particle-canvas"></canvas>
  </div>
</template>

<script>
export default {
  name: 'ParticleDemo',
  data() {
    return {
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
      this.particles = Array.from({ length: 60 }, () => ({
        x: Math.random() * 400,
        y: Math.random() * 200,
        r: 2 + Math.random() * 3,
        dx: -1 + Math.random() * 2,
        dy: -1 + Math.random() * 2,
        color: `hsl(${Math.random() * 360}, 80%, 60%)`
      }));
    },
    animate() {
      const ctx = this.$refs.particleCanvas.getContext('2d');
      ctx.clearRect(0, 0, 400, 200);
      for (const p of this.particles) {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.fill();
        p.x += p.dx;
        p.y += p.dy;
        if (p.x < 0 || p.x > 400) p.dx *= -1;
        if (p.y < 0 || p.y > 200) p.dy *= -1;
      }
      this.animationId = requestAnimationFrame(this.animate);
    },
  },
};
</script>

<style scoped>
.particle-demo {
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
