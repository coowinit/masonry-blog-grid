(() => {
  'use strict';

  const GRID_SELECTOR = '[data-masonry]';
  const ITEM_SELECTOR = '[data-masonry-item]';

  class MasonryGrid {
    constructor(grid) {
      this.grid = grid;
      this.items = new Set();
      this.frame = 0;

      this.resizeObserver = 'ResizeObserver' in window
        ? new ResizeObserver(() => this.scheduleLayout())
        : null;

      this.mutationObserver = 'MutationObserver' in window
        ? new MutationObserver(() => this.refresh())
        : null;

      this.init();
    }

    init() {
      this.refreshItems();

      if (this.resizeObserver) {
        this.resizeObserver.observe(this.grid);
      }

      if (this.mutationObserver) {
        this.mutationObserver.observe(this.grid, {
          childList: true,
          subtree: true
        });
      }

      this.scheduleLayout();
    }

    refresh() {
      this.refreshItems();
      this.scheduleLayout();
    }

    refreshItems() {
      const currentItems = new Set(this.grid.querySelectorAll(ITEM_SELECTOR));

      if (this.resizeObserver) {
        this.items.forEach((item) => {
          if (!currentItems.has(item)) {
            this.resizeObserver.unobserve(item);
          }
        });

        currentItems.forEach((item) => {
          if (!this.items.has(item)) {
            this.resizeObserver.observe(item);
          }
        });
      }

      this.items = currentItems;
    }

    getSettings() {
      const styles = getComputedStyle(this.grid);

      return {
        enabled: styles.getPropertyValue('--masonry-enabled').trim() !== '0',
        rowHeight: parseFloat(styles.getPropertyValue('--masonry-row')) || 4,
        gap: parseFloat(styles.getPropertyValue('--masonry-gap')) || 0
      };
    }

    layout() {
      const { enabled, rowHeight, gap } = this.getSettings();

      if (!enabled) {
        this.items.forEach((item) => {
          item.style.gridRowEnd = '';
        });
        return;
      }

      this.items.forEach((item) => {
        item.style.gridRowEnd = 'auto';

        const itemHeight = item.getBoundingClientRect().height;
        const rowSpan = Math.ceil((itemHeight + gap) / rowHeight);

        item.style.gridRowEnd = `span ${rowSpan}`;
      });
    }

    scheduleLayout() {
      if (this.frame) return;

      this.frame = requestAnimationFrame(() => {
        this.frame = 0;
        this.layout();
      });
    }
  }

  function initMasonry() {
    document.querySelectorAll(GRID_SELECTOR).forEach((grid) => {
      if (grid.dataset.masonryReady === 'true') return;

      grid.dataset.masonryReady = 'true';
      new MasonryGrid(grid);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initMasonry, { once: true });
  } else {
    initMasonry();
  }
})();
