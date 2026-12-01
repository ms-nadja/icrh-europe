// Filters (year, author, category) shared by the two publications pages.
//
// Each .pub-entry carries data-year, data-authors and data-category. The category menu is the
// same on both pages and is built from this list, in this order. To add a category, add a line
// here and use its slug in data-category; "pages" says which page(s) have entries in it.
const PUBLICATION_CATEGORIES = [
  { slug: 'activism', label: 'Activism', pages: ['journals'] },
  { slug: 'ai-digital', label: 'AI, digital and internal social media', pages: ['books', 'journals'] },
  { slug: 'appreciation', label: 'Appreciation', pages: ['journals'] },
  { slug: 'change-crisis', label: 'Change and internal crisis communication', pages: ['books'] },
  { slug: 'channels', label: 'Channels and face-to-face communication', pages: ['journals'] },
  { slug: 'dei', label: 'DEI', pages: ['books', 'journals'] },
  { slug: 'engagement', label: 'Engagement and experience', pages: ['books'] },
  { slug: 'general-practice', label: 'General practice and trends', pages: ['books'] },
  { slug: 'history', label: 'History', pages: ['journals'] },
  { slug: 'informal', label: 'Informal communication', pages: ['journals'] },
  { slug: 'leadership', label: 'Leadership communication', pages: ['journals'] },
  { slug: 'listening-voice', label: 'Listening and voice', pages: ['journals'] },
  { slug: 'measurement', label: 'Measurement', pages: ['journals'] },
  { slug: 'resilience', label: 'Resilience', pages: ['journals'] },
  { slug: 'storytelling', label: 'Storytelling', pages: ['journals'] },
];

(function () {
  const PAGES = {
    books: { name: 'Books and reports', url: 'books-and-reports.html' },
    journals: { name: 'Journals', url: 'journals.html' },
  };

  const main = document.querySelector('main[data-publications]');
  if (!main) return;
  const pageKey = main.dataset.publications;
  const otherKey = pageKey === 'books' ? 'journals' : 'books';
  const otherPage = PAGES[otherKey];

  const entries = Array.from(main.querySelectorAll('.pub-entry'));
  const sections = Array.from(main.querySelectorAll(':scope > section'));
  const authorSearch = document.getElementById('authorSearch');
  const authorSearchClear = document.getElementById('authorSearchClear');
  const clearBtn = document.getElementById('clearFilters');
  const toggle = document.getElementById('categoryToggle');
  const current = document.getElementById('categoryCurrent');
  const list = document.getElementById('categoryFilters');
  const elsewhere = document.getElementById('categoryElsewhere');

  let activeYear = 'all';
  let authorQuery = '';
  let activeCategory = null;

  // Lower-case and drop accents, so "Verčič" and "Vercic" find the same entries.
  function fold(s) {
    return (s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ø/g, 'o').replace(/ł/g, 'l');
  }

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  function isOnThisPage(category) {
    return category.pages.includes(pageKey);
  }

  /* ---- Filtering ---- */

  function applyFilters() {
    entries.forEach((entry) => {
      const matchesYear = activeYear === 'all' || entry.dataset.year === activeYear;
      const matchesAuthor = !authorQuery || fold(entry.dataset.authors).includes(authorQuery);
      const matchesCategory = !activeCategory || entry.dataset.category === activeCategory.slug;
      entry.hidden = !(matchesYear && matchesAuthor && matchesCategory);
    });

    sections.forEach((section) => {
      const sectionEntries = Array.from(section.querySelectorAll('.pub-entry'));
      const shown = sectionEntries.filter((entry) => !entry.hidden);
      const visible = shown.length;
      // No divider line or extra gap above the first / below the last entry left in the card.
      sectionEntries.forEach((entry) => {
        entry.classList.toggle('is-first-visible', entry === shown[0]);
        entry.classList.toggle('is-last-visible', entry === shown[visible - 1]);
      });
      // Headings, intro text and notes always stay. With nothing to list, a short message
      // takes the place of the white list card.
      if (sectionEntries.length) sectionEntries[0].parentElement.hidden = visible === 0;
      const note = section.querySelector('.no-results-note');
      if (note) note.hidden = !(sectionEntries.length > 0 && visible === 0);
    });

    clearBtn.hidden = activeYear === 'all' && !authorQuery && !activeCategory;
    renderElsewhereLink();
  }

  // Below the list: a link to the same category on the other page, when it has entries there.
  function renderElsewhereLink() {
    elsewhere.hidden = !(activeCategory && activeCategory.pages.includes(otherKey));
    if (elsewhere.hidden) return;
    const link = elsewhere.querySelector('a');
    link.href = otherPage.url + '?category=' + activeCategory.slug;
    link.textContent = 'See this category in ' + otherPage.name;
  }

  function updateUrl(keepHash) {
    const url = new URL(window.location.href);
    if (activeCategory) url.searchParams.set('category', activeCategory.slug);
    else url.searchParams.delete('category');
    if (!keepHash) url.hash = '';
    window.history.replaceState(null, '', url);
  }

  /* ---- Year ---- */

  const yearButtons = document.querySelectorAll('[data-filter-year]');

  function setYear(year) {
    activeYear = year;
    yearButtons.forEach((b) => b.classList.toggle('is-active', b.dataset.filterYear === year));
  }

  yearButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      setYear(btn.dataset.filterYear);
      updateUrl();
      applyFilters();
    });
  });

  /* ---- Author ---- */

  function setAuthor(value) {
    authorQuery = fold(value.trim());
    authorSearchClear.hidden = !authorQuery;
  }

  authorSearch.addEventListener('input', () => {
    setAuthor(authorSearch.value);
    updateUrl();
    applyFilters();
  });
  authorSearchClear.addEventListener('click', () => {
    authorSearch.value = '';
    setAuthor('');
    authorSearch.focus();
    updateUrl();
    applyFilters();
  });

  /* ---- Category menu ---- */

  // Bring the open menu into view, below the site header.
  function revealMenu() {
    const group = toggle.parentElement;
    const panel = group.parentElement;
    // In short windows the panel itself scrolls (it doesn't otherwise): start it at the menu.
    panel.scrollTop += group.getBoundingClientRect().top - panel.getBoundingClientRect().top;
    const target = panel.offsetHeight < window.innerHeight ? panel : group;
    target.scrollIntoView({ block: 'nearest' });
  }

  function setMenuOpen(open) {
    toggle.setAttribute('aria-expanded', String(open));
    list.hidden = !open;
    if (open) revealMenu();
  }

  function setCategory(category) {
    activeCategory = category;
    current.textContent = category ? category.label : 'All categories';
    const slug = category ? category.slug : 'all';
    list.querySelectorAll('.filter-item').forEach((item) => {
      const active = item.dataset.filterCategory === slug;
      item.classList.toggle('is-active', active);
      item.setAttribute('aria-pressed', String(active));
    });
  }

  function addMenuItem(category) {
    const item = el('button', 'filter-item');
    item.type = 'button';
    item.dataset.filterCategory = category ? category.slug : 'all';

    const label = el('span', null, category ? category.label : 'All categories');
    item.append(label);
    if (category && !isOnThisPage(category)) {
      item.classList.add('is-elsewhere');
      label.append(el('span', 'category-elsewhere', ' in ' + otherPage.name));
    } else {
      const count = category ? entries.filter((entry) => entry.dataset.category === category.slug).length : entries.length;
      item.append(el('span', 'count', String(count)));
    }

    item.addEventListener('click', () => {
      setCategory(category);
      setMenuOpen(false);
      toggle.focus({ preventScroll: true });
      updateUrl();
      applyFilters();
      // Choosing from further down the page: bring the (now shorter) results back into view.
      if (main.getBoundingClientRect().top < 0) main.scrollIntoView({ block: 'start' });
    });
    list.append(item);
  }

  addMenuItem(null);
  PUBLICATION_CATEGORIES.forEach(addMenuItem);

  toggle.addEventListener('click', () => setMenuOpen(list.hidden));
  toggle.parentElement.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !list.hidden) {
      setMenuOpen(false);
      toggle.focus();
    }
  });

  /* ---- Clear all, and links straight to an entry ---- */

  function clearAll(keepHash) {
    setYear('all');
    authorSearch.value = '';
    setAuthor('');
    setCategory(null);
    updateUrl(keepHash);
    applyFilters();
  }

  clearBtn.addEventListener('click', () => clearAll(false));

  // A link to an entry (e.g. from site search) must never land on something a filter is hiding.
  function revealHashTarget() {
    if (!window.location.hash) return;
    let target;
    try {
      target = document.getElementById(decodeURIComponent(window.location.hash.slice(1)));
    } catch (e) {
      return;
    }
    if (!target || !main.contains(target)) return;
    const emptied = target.matches('section') && !target.querySelector('.pub-entry:not([hidden])');
    if (emptied || target.closest('[hidden]')) clearAll(true);
  }

  window.addEventListener('hashchange', revealHashTarget);

  const requested = new URLSearchParams(window.location.search).get('category');
  setCategory(PUBLICATION_CATEGORIES.find((c) => c.slug === requested) || null);
  applyFilters();
  revealHashTarget();
})();
