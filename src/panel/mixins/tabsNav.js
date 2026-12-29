/**
 * @internal
 * Tabs Navigation Mixin
 */
import { usePanel } from "kirbyuse";

export default {
  props: {
    initialTab: {
      type: String,
      default: "pagevisits"
    },
    tabs: {
      type: Array,
      default: () => []
    }
  },

  data() {
    return { tab: "" };
  },

  computed: {
    currentRouteTab() {
      const panel = usePanel();
      const paths = [window.location.pathname, panel.view.path];

      for (const path of paths) {
        if (!path) continue;

        const route = path.split("?")[0].split("/").filter(Boolean).pop();
        const tab = this.tabs.find(item => item.name === route);

        if (tab) return tab.name;
        if (route === panel.view.id) return this.tabs[0]?.name || null;
      }

      return null;
    },

    tabsWithLinks() {
      const panel = usePanel();
      const route = panel.view.id;
      const url = new URL(window.location.href);
      url.search = this.timespanSearch;
      url.searchParams.delete("tab");

      return this.tabs.map(tab => {
        const search = tab.name === "information" ? "" : url.search;

        return {
          ...tab,
          link: `/${route}/${tab.name}${search}${url.hash}`
        };
      });
    }
  },

  watch: {
    currentRouteTab(value) {
      if (value) this.selectTab(value);
    },

    initialTab(value) {
      if (value) this.selectTab(value);
    }
  },

  mounted() {
    this.selectTab();
  },

  methods: {
    selectTab(tab) {
      const tabNames = this.tabs.map(t => t.name);
      const resolved = tab || this.currentRouteTab || this.initialTab || tabNames[0];

      this.tab = tabNames.includes(resolved) ? resolved : tabNames[0];

      this.updateBreadcrumb();
    },

    updateBreadcrumb() {
      const panel = usePanel();
      const label = this.tabs.find(t => t.name === this.tab)?.label || this.tab;
      panel.view.breadcrumb[0].label = label;
    }
  }
};
