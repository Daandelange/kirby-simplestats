<template>
  <k-section :label="label">
    <k-empty
      v-if="isLoading"
      icon="loader"
      layout="cards"
      :text="$t('simplestats.chart.loading')"
    />
    <div v-else class="k-simplestats-info-table k-table">
      <table>
        <tbody>
          <tr v-for="(row, i) in previewData" :key="i">
            <th data-mobile="true">{{ $t(row.label) }}</th>
            <td data-mobile="true" class="k-table-cell">
              <div v-if="row.preview === 'k-tags-field-preview'" class="k-tags-field-preview k-tags">
                <k-tag
                  v-for="(tag, index) in row.value"
                  :key="index"
                  :text="tag"
                  element="div"
                  theme="light"
                />
              </div>
              <component
                v-else
                :is="row.preview"
                :value="row.value"
                v-bind="row.props"
              />
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </k-section>
</template>

<script>
import previewRules from '../../mixins/previewRules.js';

export default {
  mixins: [previewRules],

  props: {
    label: String,
    isLoading: {
      type: Boolean,
      default: false
    },
    rows: {
      type: Array,
      default: () => []
    }
  },

  computed: {
    previewData() {
      return this.rows.map(this.normalizeRow);
    }
  },

  methods: {
    normalizeRow(row) {
      const preview = row.preview || 'k-text-field-preview';
      const rawValue = row.value;
      const formattedValue = row.format ? row.format(rawValue) : rawValue;

      const resolved = this.resolvePreview(preview, { ...row, value: formattedValue });

      return { ...row, preview, value: resolved.value ?? formattedValue, props: resolved.props };
    }
  }
};
</script>

<style>
.k-simplestats-info-table {
  overflow: auto;
}

.k-simplestats-info-table table {
  table-layout: auto;
}

.k-simplestats-info-table .k-tags-field-preview {
  flex-wrap: wrap;
  overflow: visible;
}
</style>
