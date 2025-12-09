import { createRouter, createWebHistory } from 'vue-router'
import Home from '../views/Home.vue'
import LineChartTest from '../views/LineChartTest.vue'
import BarChartTest from '../views/BarChartTest.vue'
import PieChartTest from '../views/PieChartTest.vue'
import ScatterChartTest from '../views/ScatterChartTest.vue'
import RadarChartTest from '../views/RadarChartTest.vue'
import DoughnutChartTest from '../views/DoughnutChartTest.vue'
import AreaChartTest from '../views/AreaChartTest.vue'
import WaterfallChartTest from '../views/WaterfallChartTest.vue'
import GaugeChartTest from '../views/GaugeChartTest.vue'


import SignatureDemo from '../views/SignatureDemo.vue'
import ParticleDemo from '../views/ParticleDemo.vue'
import FilterDemo from '../views/FilterDemo.vue'

import CircleProgressDemo from '../views/CircleProgressDemo.vue'
import TextEffectDemo from '../views/TextEffectDemo.vue'
import PolygonDemo from '../views/PolygonDemo.vue'

import ColorRingDemo from '../views/ColorRingDemo.vue'
import SmoothSignatureDemo from '../views/SmoothSignatureDemo.vue'
import RadarScanDemo from '../views/RadarScanDemo.vue'
import MouseParticleDemo from '../views/MouseParticleDemo.vue'
import PuzzleDemo from '../views/PuzzleDemo.vue'
import WaveTextDemo from '../views/WaveTextDemo.vue'

const routes = [
  {
    path: '/',
    name: 'home',
    component: Home
  },
  {
    path: '/signature-demo',
    name: 'signatureDemo',
    component: SignatureDemo
  },
  {
    path: '/particle-demo',
    name: 'particleDemo',
    component: ParticleDemo
  },
  {
    path: '/filter-demo',
    name: 'filterDemo',
    component: FilterDemo
  },
  {
    path: '/circle-progress-demo',
    name: 'circleProgressDemo',
    component: CircleProgressDemo
  },
  {
    path: '/text-effect-demo',
    name: 'textEffectDemo',
    component: TextEffectDemo
  },
  {
    path: '/polygon-demo',
    name: 'polygonDemo',
    component: PolygonDemo
  },
  {
    path: '/color-ring-demo',
    name: 'colorRingDemo',
    component: ColorRingDemo
  },
  {
    path: '/smooth-signature-demo',
    name: 'smoothSignatureDemo',
    component: SmoothSignatureDemo
  },
  {
    path: '/radar-scan-demo',
    name: 'radarScanDemo',
    component: RadarScanDemo
  },
  {
    path: '/mouse-particle-demo',
    name: 'mouseParticleDemo',
    component: MouseParticleDemo
  },
  {
    path: '/puzzle-demo',
    name: 'puzzleDemo',
    component: PuzzleDemo
  },
  {
    path: '/wave-text-demo',
    name: 'waveTextDemo',
    component: WaveTextDemo
  },
  {
    path: '/line-chart',
    name: 'lineChart',
    component: LineChartTest
  },
  {
    path: '/bar-chart',
    name: 'barChart',
    component: BarChartTest
  },
  {
    path: '/pie-chart',
    name: 'pieChart',
    component: PieChartTest
  },
  {
    path: '/scatter-chart',
    name: 'scatterChart',
    component: ScatterChartTest
  },
  {
    path: '/radar-chart',
    name: 'radarChart',
    component: RadarChartTest
  },
  {
    path: '/doughnut-chart',
    name: 'doughnutChart',
    component: DoughnutChartTest
  },
  {
    path: '/area-chart',
    name: 'areaChart',
    component: AreaChartTest
  },
  {
    path: '/waterfall-chart',
    name: 'waterfallChart',
    component: WaterfallChartTest
  },
  {
    path: '/gauge-chart',
    name: 'gaugeChart',
    component: GaugeChartTest
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router
