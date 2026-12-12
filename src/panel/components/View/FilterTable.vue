<template>
  <k-section :label="label" class="k-simplestats-filter-table">
    <template v-if="isSearchable" #options>
      <k-button
        icon="filter"
        size="xs"
        variant="filled"
        :text="$t('simplestats.table.filter')"
        @click="toggleSearch"
      />
    </template>

    <k-empty
      v-if="isLoading"
      icon="loader"
      layout="cards"
      :text="$t('simplestats.chart.loading')"
    />

    <template v-else>
      <k-input
        v-if="isSearchable && showSearch"
        ref="searchInput"
        :value="searchTerm"
        @input="searchTerm = $event"
        icon="search"
        type="text"
        class="k-modellist-field-search"
        :placeholder="$t('simplestats.table.filter.placeholder')"
      />

      <k-table
        :index="false"
        :columns="columns"
        :rows="paginatedRows"
        :empty="emptyText"
        @header="onHeaderClick"
        @cell="onCellClick"
      />

      <div
        v-if="sortedFilteredRows.length > pageSize"
        class="k-simplestats-filter-table-pagination"
      >
        <k-pagination
          :page="page"
          :total="sortedFilteredRows.length"
          :limit="pageSize"
          :details="true"
          @paginate="page = $event.page"
        />
      </div>
    </template>
  </k-section>
</template>

<script>
export default {
  props: {
    label: String,
    columns: Object,
    isLoading: {
      type: Boolean,
      default: false
    },
    rows: {
      type: Array,
      default: () => []
    }
  },

  data() {
    return {
      searchTerm: '',
      showSearch: false,
      sortBy: null,
      sortAsc: true,
      page: 1,
      pageSize: 20
    };
  },

  computed: {
    isSearchable() {
      return Object.values(this.columns).some(col => col.search);
    },

    emptyText() {
      return this.searchTerm
        ? this.$t('simplestats.table.filter.noresults')
        : this.$t('simplestats.table.empty');
    },

    searchableColumns() {
      return Object.entries(this.columns)
        .filter(([, col]) => col.search)
        .map(([key]) => key);
    },

    sortedFilteredRows() {
      const filtered = this.filterRows(this.rows);
      return this.sortRows(filtered);
    },

    paginatedRows() {
      const start = (this.page - 1) * this.pageSize;
      return this.sortedFilteredRows.slice(start, start + this.pageSize);
    }
  },

  watch: {
    searchTerm() {
      this.page = 1;
    },

    rows() {
      this.page = 1;
    },

    showSearch(val) {
      if (!val) return;

      this.$nextTick(() => {
        this.$refs.searchInput?.focus();
      });
    }
  },

  methods: {
    toggleSearch() {
      this.showSearch = !this.showSearch;
    },

    filterRows(rows) {
      if (!this.searchTerm) return rows;

      const term = this.searchTerm.toLowerCase();

      return rows.filter(row => {
        if (row.slug?.toLowerCase().includes(term)) return true;

        return this.searchableColumns.some(key => {
          const value = row[key];
          if (value == null || typeof value === 'object') return false;
          return String(value).toLowerCase().includes(term);
        });
      });
    },

    sortRows(rows, sortBy = this.sortBy, sortAsc = this.sortAsc) {
      if (sortBy === null) return rows;

      const { type } = this.columns[sortBy];

      return [...rows].sort((a, b) => {
        const valueA = this.normalizeSortValue(a[sortBy], type);
        const valueB = this.normalizeSortValue(b[sortBy], type);

        if (valueA === valueB) return 0;
        return (valueA > valueB ? 1 : -1) * (sortAsc ? 1 : -1);
      });
    },

    normalizeSortValue(value, type) {
      if (type === 'number' || type === 'percentage') {
        return Number(value) || 0;
      };

      if (value && typeof value === 'object') {
        value = value.text ?? value.label ?? '';
      }

      return String(value ?? '').toLowerCase();
    },

    onHeaderClick({ column, columnIndex }) {
      if (!column.sortable) return;

      if (this.sortBy !== columnIndex) {
        const currentRows = this.sortedFilteredRows;
        const sortDescendingByDefault = ['number', 'percentage', 'date'].includes(column.type);

        this.sortBy = columnIndex;
        if (sortDescendingByDefault) {
          this.sortAsc = false;
        } else {
          const ascendingRows = this.sortRows(currentRows, columnIndex, true);
          // Avoid a no-op first click when the rows are already in ascending order.
          this.sortAsc = !ascendingRows.every((row, index) => row === currentRows[index]);
        }
        this.page = 1;
        return;
      };

      this.sortAsc = !this.sortAsc;
      this.page = 1;
    },
    onCellClick(row, rowIndex){
      this.$emit('row', row, rowIndex);
    },
  }
};
</script>

<style>
.k-simplestats-filter-table .k-table thead tr th {
  cursor: pointer;
}

.k-simplestats-filter-table-pagination {
  display: flex;
  justify-content: flex-end;
  margin-top: var(--spacing-2);
}
</style>
