<template>
  <k-button-group>
    <!-- From Picker -->
    <k-button
      :dropdown="true"
      :text="formatDateLabel(dateFrom)"
      icon="calendar"
      size="sm"
      variant="filled"
      :disabled="disabled"
      @click="$refs.fromDropdown.toggle()"
    />
    <k-picklist-dropdown
      ref="fromDropdown"
      :multiple="false"
      :options="fromOptions"
      :search="{ display: 12 }"
      :value="dateFrom"
      @input="onSelect('from', $event)"
    />

    <k-icon type="expand-horizontal" alt="to" />

    <!-- To Picker -->
    <k-button
      :dropdown="true"
      :text="formatDateLabel(dateTo)"
      icon="calendar"
      size="sm"
      variant="filled"
      :disabled="disabled"
      @click="$refs.toDropdown.toggle()"
    />
    <k-picklist-dropdown
      ref="toDropdown"
      :multiple="false"
      :options="toOptions"
      :search="{ display: 12 }"
      :value="dateTo"
      @input="onSelect('to', $event)"
    />
  </k-button-group>
</template>

<script>
import { useLibrary, usePanel } from "kirbyuse";

export default {
  props: {
    disabled: {
      type: Boolean,
      default: false
    },
    dateChoices: {
      type: Array,
      default: () => []
    },
    timePeriod: {
      type: String,
      default: 'Monthly'
    },
    timeFormat: {
      type: String,
      default: 'MMM YYYY'
    },
    initialViewPeriods: {
      type: Number,
      default: -1
    }
  },

  data() {
    return {
      dateFrom: '',
      dateTo: ''
    };
  },

  mounted() {
    const range = this.queryRange();

    if (range) {
      this.dateFrom = range.from;
      this.dateTo = range.to;
      this.update();
    } else {
      this.reset();
    }
  },

  computed: {
    isSimpleStatsHome() {
      const panel = usePanel();
      const path = panel.view.path?.split("?")[0].split("/").filter(Boolean).pop();

      return path === panel.view.id;
    },

    viewTimestamp() {
      return usePanel().view.timestamp;
    },

    fromOptions() {
      return this.mapOptions(this.dateFrom, this.dateTo, 'from');
    },

    toOptions() {
      return this.mapOptions(this.dateFrom, this.dateTo, 'to');
    }
  },

  watch: {
    disabled(value) {
      if (!value) return;

      this.$refs.fromDropdown?.close();
      this.$refs.toDropdown?.close();
    },

    viewTimestamp() {
      if (this.isSimpleStatsHome) this.reset();
    }
  },

  methods: {
    defaultRange() {
      const lastIndex = this.dateChoices.length - 1;
      let from = this.dateChoices[0];
      const to = this.dateChoices[lastIndex];

      if (this.initialViewPeriods > 0) {
        from =
          this.dateChoices[Math.max(0, lastIndex - this.initialViewPeriods)];
      }

      return { from, to };
    },

    queryRange() {
      const url = new URL(window.location.href);
      const from = url.searchParams.get("from");
      const to = url.searchParams.get("to");
      const fromIndex = this.dateChoices.indexOf(from);
      const toIndex = this.dateChoices.indexOf(to);

      if (fromIndex < 0 || toIndex < 0 || fromIndex > toIndex) return null;

      return { from, to };
    },

    reset() {
      const { from, to } = this.defaultRange();
      this.dateFrom = from;
      this.dateTo = to;
      this.update();
    },

    formatDateLabel(date) {
      if (!date) return 'Select date';
      const format = this.timeFormat;//this.timePeriod === 'Monthly' ? 'MMM YYYY' : 'MMM YYYY'; // use timeFrameUtility?
      const library = useLibrary();
      return library.dayjs(date).format(format);
    },

    mapOptions(from, to, type) {
      const fromIndex = this.dateChoices.indexOf(from);
      const toIndex = this.dateChoices.indexOf(to);

      return this.dateChoices.map((date, i) => ({
        value: date,
        text: this.formatDateLabel(date),
        disabled:
          type === 'from'
            ? toIndex >= 0 && i > toIndex
            : fromIndex >= 0 && i < fromIndex,
      }));
    },

    onSelect(which, value) {
      if (this.disabled) return;

      if (!value || this[`date${this.capitalize(which)}`] === value) {
        this.$refs[`${which}Dropdown`]?.close();
        return;
      }

      this[`date${this.capitalize(which)}`] = value;
      this.$refs[`${which}Dropdown`]?.close();
      this.update();
    },

    capitalize(str) {
      return str.charAt(0).toUpperCase() + str.slice(1);
    },

    update() {
      this.updateUrl();
      this.$emit('change', {
        from: this.dateFrom,
        to: this.dateTo
      });
    },

    updateUrl() {
      const url = new URL(window.location.href);
      const { from, to } = this.defaultRange();

      if (
        !this.dateFrom ||
        !this.dateTo ||
        (this.dateFrom === from && this.dateTo === to)
      ) {
        url.searchParams.delete("from");
        url.searchParams.delete("to");
      } else {
        url.searchParams.set("from", this.dateFrom);
        url.searchParams.set("to", this.dateTo);
      }

      window.history.replaceState(window.history.state, "", url);
    }
  }
};
</script>
