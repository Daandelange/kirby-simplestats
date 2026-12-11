<template>
  <k-section :class="chartClass" :label="label">
    <!-- Download Button -->
    <template v-if="download !== false" #options>
      <a
        :download="downloadFileName"
        :href="base64image"
      >
        <k-button
          :text="$t('simplestats.chart.download')"
          :disabled="!base64image"
          icon="download"
          size="xs"
          variant="filled"
        />
      </a>
    </template>

    <!-- Chart -->
    <div
      v-if="hasData"
      class="k-simplestats-chart-wrapper"
      :style="{ height: chartContainerHeight }"
    >
      <component
        :is="type + 'Chart'"
        :data="fullChartData"
        :options="fullChartOptions"
        ref="chart"
      />
    </div>

    <!-- Empty state -->
    <k-empty
      v-else
      :icon="isLoading ? 'loader' : 'chart'"
      layout="cards"
      :text="emptyText"
      :style="{ height: chartContainerHeight }"
    />
  </k-section>
</template>

<script>
import {Line as LineChart, Bar as BarChart, Pie as PieChart } from 'vue-chartjs';
import chartUtils from '../../mixins/chartUtils.js';

export default {
  mixins: [chartUtils],

  components: { LineChart, BarChart, PieChart },

  mounted() {
    document.addEventListener('visibilitychange', this.refreshChart);
  },

  beforeUnmount() {
    document.removeEventListener('visibilitychange', this.refreshChart);
  },

  props: {
    label: String,
    type: {
      type: String,
      validator: v => ['Line', 'Bar', 'Pie'].includes(v)
    },
    chartData: {
      type: Array,
      default: () => []
    },
    chartLabels: {
      type: Array,
      default: () => []
    },
    chartOptions: {
      type: Object,
      default: () => ({})
    },
    isLoading: {
      type: Boolean,
      default: false
    },
    download: {
      type: [String, Boolean],
      default: false
    }
  },

  computed: {
    chartClass() {
      return `k-simplestats-chart k-simplestats-${this.type.toLowerCase()}-chart`;
    },

    hasData() {
      return this.chartData.some(dataset => Array.isArray(dataset.data) && dataset.data.length);
    },

    fullChartData() {
      return this.prepareChartData(this.chartData, this.chartLabels, this.type);
    },

    fullChartOptions() {
      return this.buildChartOptions(this.chartOptions);
    },

    emptyText() {
      if (this.isLoading) return this.$t('simplestats.chart.loading');

      return this.chartData.length === 0
        ? this.$t('simplestats.chart.empty')
        : this.$t('simplestats.chart.nodatatimeframe');
    },

    chartContainerHeight() {
      const spacing = this.type === 'Pie' ? '--spacing-10' : '--spacing-8';
      return `calc(${this.height}px + var(${spacing}))`;
    },

    downloadFileName() {
      const date = new Date();
      const suffix = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`;
      return String(this.download || 'MyChart.png').replace('.png', `-${suffix}.png`);
    }
  },

  methods: {
    refreshChart() {
      if (document.visibilityState !== 'visible') return;

      this.$nextTick(() => {
        const chart = this.$refs.chart?.chart;
        if (!chart) return;

        chart.resize();
        chart.update('none');
      });
    }
  }
};
</script>

<style>
.k-simplestats-chart .k-simplestats-chart-wrapper {
  position: relative;
  box-sizing: border-box;
  background-color: var(--table-color-back);
  padding: var(--spacing-4) var(--spacing-3);
  box-shadow: var(--shadow);
  border-radius: var(--rounded);
}

.k-simplestats-chart.k-simplestats-pie-chart .k-simplestats-chart-wrapper {
  padding: var(--spacing-4) 0 var(--spacing-6);
}
</style>
