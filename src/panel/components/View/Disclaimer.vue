<template>
  <k-box v-if="visible && !dismissed" theme="info" class="k-simplestats-disclaimer">
    <k-button
      class="k-simplestats-disclaimer-close"
      size="xs"
      icon="cancel-small"
      :title="$t('simplestats.disclaimer.dismiss')"
      :aria-label="$t('simplestats.disclaimer.dismiss')"
      @click="dismiss"
    />

    <k-text size="small">
      <h3>{{ $t('simplestats.disclaimer.title') }}</h3>
      <p v-html="$t('simplestats.disclaimer.text')"></p>
    </k-text>
  </k-box>
</template>

<script>
export default {
  props: {
    visible: {
      type: Boolean,
      default: true
    }
  },

  data() {
    return {
      dismissed: false
    };
  },

  created() {
    this.dismissed = localStorage.getItem("ss-dismiss-disclaimer") === "true";
  },

  methods: {
    dismiss() {
      this.dismissed = true;
      localStorage.setItem("ss-dismiss-disclaimer", "true");
    }
  }
};
</script>

<style>
.k-simplestats-disclaimer {
  position: relative;
  padding: var(--spacing-6) !important;
}

.k-simplestats-disclaimer-close {
  position: absolute;
  inset-block-start: var(--spacing-2);
  inset-inline-end: var(--spacing-2);
}
</style>
