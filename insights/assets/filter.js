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

  function applyFilter(requested, { updateUrl = false } = {}) {
    const active = allowed.has(requested) ? requested : 'all';

    if (active === 'all') {
      if (featuredCard && featuredCard.parentElement !== featuredSection) {
        featuredCard.classList.add('featured-guide');
        featuredSection.append(featuredCard);
      }
      featuredSection.hidden = false;
    } else {
      featuredSection.hidden = true;
      if (featuredCard) {
        if (featuredCard.dataset.category === active) {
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
      const matches = active === 'all' || card.dataset.category === active;
      card.hidden = !matches;
      if (matches) visibleCount++;
    }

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
      const label = activeTab?.dataset.label || '';
      const nextStatus = active === 'all'
        ? defaultStatus
        : `Showing ${visibleCount} ${label} ${visibleCount === 1 ? 'guide' : 'guides'}`;
      if (status.textContent !== nextStatus) status.textContent = nextStatus;
    }

    if (updateUrl && window.history?.replaceState) {
      const url = new URL(window.location.href);
      if (active === 'all') url.searchParams.delete('category');
      else url.searchParams.set('category', active);
      url.hash = '';
      window.history.replaceState(null, '', `${url.pathname}${url.search}`);
    }
  }

  for (const tab of tabs) {
    tab.addEventListener('click', event => {
      event.preventDefault();
      applyFilter(tab.dataset.filter, { updateUrl: true });
    });
  }

  window.addEventListener('popstate', () => {
    applyFilter(new URLSearchParams(window.location.search).get('category') || 'all');
  });

  const initial = new URLSearchParams(window.location.search).get('category');
  if (initial) applyFilter(initial);
})();
