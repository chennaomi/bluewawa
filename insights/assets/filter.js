(() => {
  const nav = document.querySelector('[data-topic-filter]');
  const featuredSection = document.querySelector('.featured-section');
  const guideGrid = document.querySelector('.guide-grid');
  if (!nav || !featuredSection || !guideGrid) return;

  const tabs = [...nav.querySelectorAll('[data-filter]')];
  const allowed = new Set(tabs.map(tab => tab.dataset.filter).filter(Boolean));
  const featuredCard = featuredSection.querySelector('.guide-card');
  const allCards = [...document.querySelectorAll('.guide-card[data-category]')];
  const heading = document.getElementById('guides-title');
  const status = document.getElementById('guides-status');
  const defaultHeading = heading ? heading.textContent : 'Build your next move.';
  const defaultStatus = status ? status.textContent : `${allCards.length} guides`;

  const searchForm = document.querySelector('[data-guide-search]');
  const searchInput = document.querySelector('[data-search-input]');
  const searchClear = document.querySelector('[data-search-clear]');
  const emptyState = document.querySelector('[data-search-empty]');
  const resetButton = document.querySelector('[data-search-reset]');
  if (searchForm) searchForm.hidden = false;

  let currentCategory = 'all';
  let currentQuery = '';

  function cardHaystack(card) {
    if (card.dataset && typeof card.dataset.search === 'string') return card.dataset.search.toLowerCase();
    return `${card.textContent || ''} ${card.id || ''}`.toLowerCase();
  }

  function applyState(requestedCategory, requestedQuery = currentQuery, { updateUrl = false } = {}) {
    const active = allowed.has(requestedCategory) ? requestedCategory : 'all';
    const trimmed = String(requestedQuery || '').replace(/\s+/g, ' ').trim().slice(0, 80);
    const tokens = trimmed ? trimmed.toLowerCase().split(' ').filter(Boolean) : [];
    const isFiltering = active !== 'all' || tokens.length > 0;

    currentCategory = active;
    currentQuery = trimmed;

    if (searchClear) searchClear.hidden = trimmed.length === 0;

    const cardMatches = card => {
      const catOk = active === 'all' || card.dataset.category === active;
      if (!catOk) return false;
      if (!tokens.length) return true;
      const hay = cardHaystack(card);
      return tokens.every(token => hay.includes(token));
    };

    if (!isFiltering) {
      if (featuredCard && featuredCard.parentElement !== featuredSection) {
        featuredCard.classList.add('featured-guide');
        featuredSection.append(featuredCard);
      }
      featuredSection.hidden = false;
    } else {
      featuredSection.hidden = true;
      if (featuredCard) {
        if (cardMatches(featuredCard)) {
          featuredCard.classList.remove('featured-guide');
          if (guideGrid.firstElementChild !== featuredCard) guideGrid.prepend(featuredCard);
        } else if (featuredCard.parentElement !== featuredSection) {
          featuredCard.classList.add('featured-guide');
          featuredSection.append(featuredCard);
        }
      }
    }

    let visibleCount = 0;
    for (const card of allCards) {
      const matches = cardMatches(card);
      card.hidden = !matches;
      if (matches) visibleCount++;
    }

    if (emptyState) emptyState.hidden = visibleCount > 0;
    guideGrid.hidden = visibleCount === 0;

    let activeTab = tabs[0];
    for (const tab of tabs) {
      if (tab.dataset.filter === active) {
        tab.setAttribute('aria-current', 'true');
        activeTab = tab;
      } else {
        tab.removeAttribute('aria-current');
      }
    }

    if (heading) {
      heading.textContent = active === 'all' ? defaultHeading : (activeTab?.dataset.heading || defaultHeading);
    }
    if (status) {
      const label = active === 'all' ? '' : (activeTab?.dataset.label || '');
      let nextStatus;
      if (!isFiltering) {
        nextStatus = defaultStatus;
      } else if (tokens.length > 0) {
        const prefix = label ? `${label} ` : '';
        nextStatus = visibleCount === 0
          ? `No ${prefix}guides match “${trimmed}”`
          : `Showing ${visibleCount} ${prefix}${visibleCount === 1 ? 'guide' : 'guides'} matching “${trimmed}”`;
      } else {
        nextStatus = `Showing ${visibleCount} ${label} ${visibleCount === 1 ? 'guide' : 'guides'}`;
      }
      if (status.textContent !== nextStatus) status.textContent = nextStatus;
    }

    if (updateUrl && window.history?.replaceState) {
      const url = new URL(window.location.href);
      url.searchParams.delete('category');
      url.searchParams.delete('q');
      if (active !== 'all') url.searchParams.set('category', active);
      if (trimmed) url.searchParams.set('q', trimmed);
      url.hash = '';
      window.history.replaceState(null, '', `${url.pathname}${url.search}`);
    }
  }

  for (const tab of tabs) {
    tab.addEventListener('click', event => {
      event.preventDefault();
      applyState(tab.dataset.filter, currentQuery, { updateUrl: true });
    });
  }

  if (searchForm) {
    searchForm.addEventListener('submit', event => {
      event.preventDefault();
      if (searchInput) applyState(currentCategory, searchInput.value, { updateUrl: true });
    });
  }

  if (searchInput) {
    searchInput.addEventListener('input', () => {
      applyState(currentCategory, searchInput.value, { updateUrl: true });
    });
    searchInput.addEventListener('keydown', event => {
      if (event.key === 'Escape' && searchInput.value) {
        event.preventDefault();
        searchInput.value = '';
        applyState(currentCategory, '', { updateUrl: true });
      }
    });
  }

  if (searchClear && searchInput) {
    searchClear.addEventListener('click', () => {
      searchInput.value = '';
      applyState(currentCategory, '', { updateUrl: true });
      searchInput.focus();
    });
  }

  if (resetButton) {
    resetButton.addEventListener('click', () => {
      if (searchInput) searchInput.value = '';
      applyState('all', '', { updateUrl: true });
      searchInput?.focus();
    });
  }

  window.addEventListener('popstate', () => {
    const params = new URLSearchParams(window.location.search);
    const nextQ = params.get('q') || '';
    if (searchInput) searchInput.value = nextQ;
    applyState(params.get('category') || 'all', nextQ);
  });

  const initialParams = new URLSearchParams(window.location.search);
  const initialCategory = initialParams.get('category');
  const initialQuery = initialParams.get('q') || '';
  if (searchInput && initialQuery) {
    searchInput.value = initialQuery.replace(/\s+/g, ' ').trim().slice(0, 80);
  }
  if (initialCategory || initialQuery) {
    applyState(initialCategory || 'all', initialQuery);
  }
})();
