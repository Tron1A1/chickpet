/* =============================================
   CHICKPET — Main JS (shared across all pages)
   ============================================= */

// ---------- NAVBAR scroll effect ----------
const navbar = document.getElementById('navbar');
if (navbar) {
  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 20);
  }, { passive: true });
}

// ---------- Mobile hamburger ----------
const hamburger = document.getElementById('hamburger');
const mobileNav = document.getElementById('mobileNav');
if (hamburger && mobileNav) {
  hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('open');
    mobileNav.classList.toggle('open');
  });
  // Close on outside click
  document.addEventListener('click', (e) => {
    if (!hamburger.contains(e.target) && !mobileNav.contains(e.target)) {
      hamburger.classList.remove('open');
      mobileNav.classList.remove('open');
    }
  });
}

// ---------- Scroll reveal ----------
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(el => {
    if (el.isIntersecting) {
      el.target.classList.add('visible');
      revealObserver.unobserve(el.target);
    }
  });
}, { threshold: 0.12 });

document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

// ---------- Toast notifications ----------
function showToast(message, type = 'info', duration = 3500) {
  const container = document.getElementById('toastContainer');
  if (!container) return;

  const icons = { success: 'fa-check-circle', error: 'fa-circle-xmark', info: 'fa-circle-info' };
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `<i class="fa-solid ${icons[type] || icons.info}"></i> ${message}`;
  container.appendChild(toast);

  requestAnimationFrame(() => {
    requestAnimationFrame(() => toast.classList.add('show'));
  });

  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => toast.remove(), 350);
  }, duration);
}

// ---------- Tab switching (landing page) ----------
document.querySelectorAll('.tab-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const tabId = btn.dataset.tab;
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
    btn.classList.add('active');
    const target = document.getElementById(`tab-${tabId}`);
    if (target) target.classList.add('active');
  });
});

// ---------- Session package picker (listing page) ----------
document.querySelectorAll('.session-opt').forEach(opt => {
  opt.addEventListener('click', () => {
    document.querySelectorAll('.session-opt').forEach(o => o.classList.remove('selected'));
    opt.classList.add('selected');
  });
});

// ---------- Render listing card HTML ----------
function renderCard(item) {
  const isService = item.type === 'service';
  const badgeHtml = item.badges.slice(0, 2).map(b =>
    `<span class="tag ${b === 'Top Seller' || b === 'Hot Seller' || b === 'Best Seller' ? 'tag--gold' : 'tag--green'}">${b}</span>`
  ).join('');
  const priceStr = isService
    ? `$${item.price}<span> / ${item.price_unit || item.priceUnit || 'session'}</span>`
    : `$${Number(item.price).toFixed(2)}`;

  return `
    <div class="listing-card" onclick="window.location.href='listing.html'">
      <div class="listing-card-img">
        <img src="${item.image}" alt="${item.title}" loading="lazy" />
        <div class="listing-card-badge">${badgeHtml}</div>
        <button class="listing-card-fav" onclick="event.stopPropagation(); toggleFav(this)" title="Save">
          <i class="fa-regular fa-heart"></i>
        </button>
      </div>
      <div class="listing-card-body">
        ${isService ? `
          <div class="trainer-mini">
            <img src="${item.trainer.avatar}" alt="${item.trainer.name}" />
            <div>
              <div class="name">${item.trainer.name} ${item.trainer.verified ? '<span class="verified">✓</span>' : ''}</div>
            </div>
          </div>` : ''}
        <div class="listing-card-meta">
          <span class="listing-card-category">${formatCategory(item.category)}</span>
          <div class="rating">
            <span class="stars">★</span>
            <strong>${item.rating}</strong>
            <span class="count">(${item.reviewCount})</span>
          </div>
        </div>
        <h3>${item.title}</h3>
        <p>${item.desc}</p>
        <div class="listing-card-footer">
          <div class="listing-price">${priceStr}</div>
          <button class="btn btn-primary btn-sm" onclick="event.stopPropagation(); window.location.href='listing.html'">
            ${isService ? 'Book' : 'Buy'} <i class="fa-solid fa-arrow-right"></i>
          </button>
        </div>
      </div>
    </div>`;
}

function formatCategory(cat) {
  const map = {
    'personal-training': 'Personal Training',
    'crossfit': 'CrossFit',
    'yoga': 'Yoga & Pilates',
    'nutrition': 'Nutrition',
    'equipment': 'Equipment',
    'supplements': 'Supplements',
    'running': 'Running & Cardio',
    'sports': 'Sports Coaching',
    'wellness': 'Wellness',
  };
  return map[cat] || cat;
}

// ---------- Populate landing page tabs ----------
const trainersGrid = document.getElementById('trainers-grid');
const productsGrid = document.getElementById('products-grid');

if (trainersGrid && typeof TRAINERS !== 'undefined') {
  trainersGrid.innerHTML = TRAINERS.slice(0, 4).map(renderCard).join('');
  // Re-observe new cards
  trainersGrid.querySelectorAll('.listing-card').forEach((el, i) => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(30px)';
    el.style.transition = `opacity 0.5s ease ${i * 0.1}s, transform 0.5s ease ${i * 0.1}s`;
    setTimeout(() => {
      el.style.opacity = '1';
      el.style.transform = 'translateY(0)';
    }, 100 + i * 100);
  });
}

if (productsGrid && typeof PRODUCTS !== 'undefined') {
  productsGrid.innerHTML = PRODUCTS.slice(0, 4).map(renderCard).join('');
}

// ---------- Counter animation ----------
function animateCounter(el) {
  const target = parseFloat(el.dataset.target || el.textContent);
  const suffix = el.dataset.suffix || '';
  const isDecimal = !Number.isInteger(target);
  const duration = 1800;
  const step = 16;
  const increment = target / (duration / step);
  let current = 0;

  const timer = setInterval(() => {
    current += increment;
    if (current >= target) {
      current = target;
      clearInterval(timer);
    }
    el.textContent = isDecimal
      ? current.toFixed(1) + suffix
      : Math.floor(current).toLocaleString() + suffix;
  }, step);
}

// ---------- Wishlist / heart toggle ----------
function toggleFav(btn) {
  const icon = btn.querySelector('i');
  const isActive = btn.classList.toggle('active');
  icon.className = isActive ? 'fa-solid fa-heart' : 'fa-regular fa-heart';
  showToast(isActive ? 'Added to saved listings' : 'Removed from saved', isActive ? 'success' : 'info');
}

// ---- Listing page: gallery swap ----
function swapImg(thumb, src) {
  const main = document.getElementById('mainImg');
  if (main) { main.src = src; }
  document.querySelectorAll('.gallery-thumb').forEach(t => t.classList.remove('active'));
  thumb.classList.add('active');
}

// ---- Listing page: book / message ----
function bookNow() {
  showToast('Opening secure checkout...', 'success');
}
function messageTrainer() {
  showToast('Opening conversation with Alex...', 'info');
}
function markHelpful(btn) {
  btn.disabled = true;
  const current = parseInt(btn.textContent.match(/\d+/)[0]);
  btn.textContent = `👍 Yes (${current + 1})`;
  showToast('Thanks for your feedback!', 'success');
}
function shareListning() {
  if (navigator.share) {
    navigator.share({ title: document.title, url: window.location.href });
  } else {
    navigator.clipboard.writeText(window.location.href)
      .then(() => showToast('Link copied to clipboard!', 'success'));
  }
}
function toggleWishlist(btn) {
  const isActive = btn.classList.toggle('active');
  btn.innerHTML = isActive
    ? '<i class="fa-solid fa-heart" style="color:var(--accent);"></i> Saved'
    : '<i class="fa-regular fa-heart"></i> Save';
  showToast(isActive ? 'Saved to your wishlist' : 'Removed from wishlist', isActive ? 'success' : 'info');
}

// ---- Populate related listings ----
const relatedGrid = document.getElementById('relatedGrid');
if (relatedGrid && typeof TRAINERS !== 'undefined') {
  relatedGrid.innerHTML = TRAINERS.slice(1, 4).map(renderCard).join('');
}

// ---- Smooth scroll for anchor links ----
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', e => {
    const target = document.querySelector(a.getAttribute('href'));
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
});
