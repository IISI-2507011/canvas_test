<template>
  <div class="filter-demo">
    <h2>Canvas 圖片濾鏡（灰階）範例</h2>
    <input type="file" @change="onFileChange" accept="image/*" />
    <canvas ref="filterCanvas" width="400" height="250" class="filter-canvas"></canvas>
    <div class="btns">
      <button @click="applyGray">套用灰階濾鏡</button>
      <button @click="resetImage">還原圖片</button>
    </div>
  </div>
</template>

<script>
export default {
  name: 'FilterDemo',
  data() {
    return {
      img: null,
      imgData: null,
    };
  },
  methods: {
    onFileChange(e) {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (evt) => {
        this.img = new window.Image();
        this.img.onload = () => {
          const ctx = this.$refs.filterCanvas.getContext('2d');
          ctx.clearRect(0, 0, 400, 250);
          ctx.drawImage(this.img, 0, 0, 400, 250);
          this.imgData = ctx.getImageData(0, 0, 400, 250);
        };
        this.img.src = evt.target.result;
      };
      reader.readAsDataURL(file);
    },
    applyGray() {
      if (!this.imgData) return;
      const ctx = this.$refs.filterCanvas.getContext('2d');
      const data = new Uint8ClampedArray(this.imgData.data);
      for (let i = 0; i < data.length; i += 4) {
        const avg = (data[i] + data[i+1] + data[i+2]) / 3;
        data[i] = data[i+1] = data[i+2] = avg;
      }
      const newImgData = new ImageData(data, 400, 250);
      ctx.putImageData(newImgData, 0, 0);
    },
    resetImage() {
      if (!this.img) return;
      const ctx = this.$refs.filterCanvas.getContext('2d');
      ctx.clearRect(0, 0, 400, 250);
      ctx.drawImage(this.img, 0, 0, 400, 250);
    },
  },
};
</script>

<style scoped>
.filter-demo {
  margin: 40px auto;
  width: 420px;
  text-align: center;
}
.filter-canvas {
  border: 2px solid #888;
  border-radius: 8px;
  background: #fff;
  margin-bottom: 10px;
}
.btns {
  margin-top: 10px;
}
</style>
