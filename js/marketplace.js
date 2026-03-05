/* =============================================
   CHICKPET — Marketplace Page JS
   ============================================= */

let currentView = 'grid';
let filteredListings = [...ALL_LISTINGS];

// Initial render
renderListings(filteredListings);
checkUrlParams();

// ---------- Render listings ----------
function renderListings(items) {
  const grid = document.getElementById('listingsGrid');
  const list = document.getElementById('listingsList');
  const countEl = document.getElementById('resultCount');

  if (countEl) countEl.textContent = items.length;

  if (items.length === 0) {
    const emptyHtml = `
      <div style="grid-column: 1/-1; text-align: center; padding: 60px 20px;">
        <div style="font-size: 3rem; margin-bottom: 16px;">🔍</div>
        <h3 style="margin-bottom: 8px;">No listings found</h3>
        <p style="color: var(--text-light); margin-bottom: 20px;">Try adjusting your filters or search term.</p>
        <button class="btn btn-outline" onclick="resetFilters()">Clear all filters</button>
      </div>`;
    if (grid) grid.innerHTML = emptyHtml;
    if (list) list.innerHTML = '';
    return;
  }

  if (grid) grid.innerHTML = items.map(renderCard).join('');
  if (list) list.innerHTML = items.map(renderListCard).join('');
}

function renderListCard(item) {
  const isService = item.type === 'service';
  const priceStr = isService
    ? `$${item.price} <span style="font-size:.8rem; color:var(--text-light);">/ ${item.priceUnit}</span>`
    : `$${Number(item.price).toFixed(2)}`;
  const badgeHtml = item.badges.slice(0, 1).map(b =>
    `<span class="tag ${b === 'Top Seller' || b === 'Hot Seller' ? 'tag--gold' : 'tag--green'}" style="font-size:.68rem;">${b}</span>`
  ).join('');

  return `
    <div class="listing-list-card" onclick="window.location.href='listing.html'">
      <div class="card-img">
        <img src="${item.image}" alt="${item.title}" loading="lazy" />
      </div>
      <div class="card-body">
        <div class="card-meta">
          <span class="listing-card-category">${formatCategory(item.category)}</span>
          ${badgeHtml}
        </div>
        <h3>${item.title}</h3>
        <p>${item.desc}</p>
        <div class="card-footer">
          <div style="display:flex; align-items:center; gap:14px; flex-wrap:wrap;">
            <div class="listing-price">${priceStr}</div>
            <div class="rating">
              <span class="stars">★</span>
              <strong>${item.rating}</strong>
              <span class="count">(${item.reviewCount})</span>
            </div>
            <span style="font-size:.78rem; color:var(--text-light);"><i class="fa-solid fa-location-dot"></i> ${item.location}</span>
          </div>
          <button class="btn btn-primary btn-sm">
            ${isService ? 'Book' : 'Buy'} <i class="fa-solid fa-arrow-right"></i>
          </button>
        </div>
      </div>
    </div>`;
}

// ---------- Filtering logic ----------
function filterListings() {
  const searchTerm = document.getElementById('searchInput')?.value.toLowerCase() || '';
  const typeVal = document.querySelector('[name="type"]:checked')?.value || '';
  const checkedCats = [...document.querySelectorAll('.cat-filter:checked')].map(c => c.value);
  const minPrice = parseFloat(document.getElementById('priceMin')?.value) || 0;
  const maxPrice = parseFloat(document.getElementById('priceMax')?.value) || Infinity;
  const minRating = parseFloat(document.querySelector('[name="rating"]:checked')?.value) || 0;
  const sortVal = document.getElementById('sortSelect')?.value || 'featured';

  let results = ALL_LISTINGS.filter(item => {
    const matchSearch = !searchTerm
      || item.title.toLowerCase().includes(searchTerm)
      || item.desc.toLowerCase().includes(searchTerm)
      || item.category.includes(searchTerm)
      || (item.trainer?.name || '').toLowerCase().includes(searchTerm);
    const matchType = !typeVal || item.type === typeVal;
    const matchCat = checkedCats.length === 0 || checkedCats.includes(item.category);
    const matchPrice = item.price >= minPrice && item.price <= maxPrice;
    const matchRating = item.rating >= minRating;
    return matchSearch && matchType && matchCat && matchPrice && matchRating;
  });

  // Sort
  switch (sortVal) {
    case 'rating':    results.sort((a, b) => b.rating - a.rating); break;
    case 'price-low': results.sort((a, b) => a.price - b.price); break;
    case 'price-high':results.sort((a, b) => b.price - a.price); break;
    case 'newest':    results.sort((a, b) => b.id - a.id); break;
    default:          results.sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0)); break;
  }

  filteredListings = results;
  renderListings(results);
  renderActiveFilters(checkedCats, typeVal, minPrice, maxPrice, minRating);

  if (currentView === 'list') setView('list');
}

// ---------- Search from URL params ----------
function checkUrlParams() {
  const params = new URLSearchParams(window.location.search);
  const cat = params.get('cat');
  if (cat) {
    const catCheckbox = document.querySelector(`.cat-filter[value="${cat}"]`);
    if (catCheckbox) {
      catCheckbox.checked = true;
      filterListings();
    }
  }
}

function applySearch() {
  filterListings();
}

// ---------- Active filter chips ----------
function renderActiveFilters(cats, type, minP, maxP, minR) {
  const container = document.getElementById('activeFilters');
  if (!container) return;
  const chips = [];

  if (type) chips.push({ label: type === 'service' ? 'Services Only' : 'Products Only', key: 'type' });
  cats.forEach(c => chips.push({ label: formatCategory(c), key: `cat-${c}` }));
  if (minP > 0) chips.push({ label: `Min $${minP}`, key: 'minP' });
  if (maxP < Infinity) chips.push({ label: `Max $${maxP}`, key: 'maxP' });
  if (minR > 0) chips.push({ label: `${minR}+ stars`, key: 'rating' });

  container.innerHTML = chips.map(c => `
    <div class="filter-chip">
      ${c.label}
      <button onclick="removeFilter('${c.key}')" title="Remove">×</button>
    </div>`).join('');
}

function removeFilter(key) {
  if (key === 'type') {
    document.querySelector('[name="type"][value=""]').checked = true;
  } else if (key.startsWith('cat-')) {
    const val = key.replace('cat-', '');
    const cb = document.querySelector(`.cat-filter[value="${val}"]`);
    if (cb) cb.checked = false;
  } else if (key === 'minP') {
    document.getElementById('priceMin').value = '';
  } else if (key === 'maxP') {
    document.getElementById('priceMax').value = '';
  } else if (key === 'rating') {
    document.querySelector('[name="rating"][value=""]').checked = true;
  }
  filterListings();
}

function resetFilters() {
  document.querySelector('[name="type"][value=""]').checked = true;
  document.querySelectorAll('.cat-filter').forEach(cb => cb.checked = false);
  document.getElementById('priceMin').value = '';
  document.getElementById('priceMax').value = '';
  document.querySelector('[name="rating"][value=""]').checked = true;
  document.getElementById('searchInput').value = '';
  filterListings();
  showToast('All filters cleared', 'info');
}

// ---------- View toggle ----------
function setView(view) {
  currentView = view;
  const grid = document.getElementById('listingsGrid');
  const list = document.getElementById('listingsList');
  const gridBtn = document.getElementById('gridViewBtn');
  const listBtn = document.getElementById('listViewBtn');

  if (view === 'grid') {
    grid.style.display = '';
    list.style.display = 'none';
    gridBtn.classList.add('active');
    listBtn.classList.remove('active');
  } else {
    grid.style.display = 'none';
    list.style.display = '';
    gridBtn.classList.remove('active');
    listBtn.classList.add('active');
    renderListings(filteredListings);
  }
}

// ---------- Sidebar mobile ----------
function openSidebar() {
  document.getElementById('sidebar').classList.add('mobile-open');
  document.getElementById('sidebarOverlay').classList.add('open');
  document.body.style.overflow = 'hidden';
}
function closeSidebar() {
  document.getElementById('sidebar').classList.remove('mobile-open');
  document.getElementById('sidebarOverlay').classList.remove('open');
  document.body.style.overflow = '';
}

// ---------- Search input live filter ----------
const searchInput = document.getElementById('searchInput');
if (searchInput) {
  let debounceTimer;
  searchInput.addEventListener('input', () => {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(filterListings, 300);
  });
}
