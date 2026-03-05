/* =============================================
   CHICKPET — Sell / Create Listing Page JS
   ============================================= */

let currentStep = 1;
const totalSteps = 4;
let tags = [];
let priceType = 'fixed';

// ----- Type card selection -----
document.querySelectorAll('.type-card').forEach(card => {
  card.addEventListener('click', () => {
    document.querySelectorAll('.type-card').forEach(c => c.classList.remove('selected'));
    card.classList.add('selected');
    const isProduct = card.querySelector('input').value === 'product';
    updateCategoryOptions(isProduct);
    updatePreviewIcon(isProduct);
  });
});

function updateCategoryOptions(isProduct) {
  const sel = document.getElementById('categoryField');
  const productCats = [
    ['', 'Select a category...'],
    ['equipment', 'Gym Equipment'],
    ['supplements', 'Supplements & Nutrition'],
    ['apparel', 'Sportswear & Apparel'],
    ['accessories', 'Fitness Accessories'],
    ['tech', 'Fitness Tech & Wearables'],
  ];
  const serviceCats = [
    ['', 'Select a category...'],
    ['personal-training', 'Personal Training'],
    ['yoga', 'Yoga & Pilates'],
    ['crossfit', 'CrossFit & HIIT'],
    ['nutrition', 'Nutrition & Diet'],
    ['running', 'Running & Cardio'],
    ['sports', 'Sports Coaching'],
    ['wellness', 'Wellness & Mindfulness'],
  ];
  const opts = isProduct ? productCats : serviceCats;
  sel.innerHTML = opts.map(([v, l]) => `<option value="${v}">${l}</option>`).join('');
}

function updatePreviewIcon(isProduct) {
  const preview = document.getElementById('previewImg');
  if (preview) preview.textContent = isProduct ? '🛍️' : '🏋️';
}

// ----- Step navigation -----
function nextStep(from) {
  if (!validateStep(from)) return;
  goToStep(from + 1);
}
function prevStep(from) {
  goToStep(from - 1);
}

function goToStep(step) {
  document.querySelectorAll('.form-step').forEach(s => s.classList.remove('active'));
  const target = document.getElementById(`step${step}`);
  if (target) target.classList.add('active');
  currentStep = step;
  updateProgressBar(step);
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function updateProgressBar(step) {
  for (let i = 1; i <= totalSteps; i++) {
    const el = document.getElementById(`pstep${i}`);
    if (!el) continue;
    el.classList.remove('active', 'done');
    if (i < step) el.classList.add('done');
    if (i === step) el.classList.add('active');
  }
}

// ----- Validation -----
function validateStep(step) {
  let valid = true;

  if (step === 1) {
    const cat = document.getElementById('categoryField');
    if (!cat || !cat.value) {
      showToast('Please select a category', 'error');
      if (cat) cat.focus();
      return false;
    }
  }

  if (step === 2) {
    const title = document.getElementById('titleField');
    const titleGroup = document.getElementById('titleGroup');
    const desc = document.getElementById('descField');
    const descGroup = document.getElementById('descGroup');

    if (!title.value.trim()) {
      titleGroup.classList.add('error');
      title.focus();
      valid = false;
    } else {
      titleGroup.classList.remove('error');
    }

    if (desc.value.trim().length < 50) {
      descGroup.classList.add('error');
      if (valid) desc.focus();
      valid = false;
    } else {
      descGroup.classList.remove('error');
    }

    if (!valid) showToast('Please fill in all required fields', 'error');
  }

  if (step === 3) {
    const price = document.getElementById('priceField');
    if (priceType !== 'free' && (!price.value || parseFloat(price.value) <= 0)) {
      showToast('Please enter a valid price', 'error');
      price.focus();
      return false;
    }
  }

  return valid;
}

// ----- Tags -----
function handleTagKey(e) {
  if (e.key === 'Enter' || e.key === ',') {
    e.preventDefault();
    const input = document.getElementById('tagInput');
    const val = input.value.trim().replace(/,$/, '');
    if (val && !tags.includes(val) && tags.length < 8) {
      tags.push(val);
      renderTags();
    }
    input.value = '';
  }
}

function renderTags() {
  const wrap = document.getElementById('tagsWrap');
  const input = document.getElementById('tagInput');
  // Remove old chips
  wrap.querySelectorAll('.tag-chip').forEach(c => c.remove());
  tags.forEach(tag => {
    const chip = document.createElement('span');
    chip.className = 'tag-chip';
    chip.innerHTML = `${tag} <button onclick="removeTag('${tag}')">×</button>`;
    wrap.insertBefore(chip, input);
  });
}

function removeTag(tag) {
  tags = tags.filter(t => t !== tag);
  renderTags();
}

// ----- Price type -----
function setPriceType(type, btn) {
  priceType = type;
  document.querySelectorAll('.price-tab').forEach(t => t.classList.remove('active'));
  btn.classList.add('active');

  const priceGroup = document.getElementById('priceGroup');
  const priceField = document.getElementById('priceField');
  const priceHint = document.getElementById('priceHint');

  const hints = {
    fixed:     'Enter your fixed price in USD',
    'per-session': 'Enter your price per training session in USD',
    monthly:   'Enter your monthly subscription price in USD',
    free:      'This listing will be free for buyers',
  };

  if (priceHint) priceHint.textContent = hints[type] || hints.fixed;

  if (type === 'free') {
    priceField.value = '0';
    priceField.disabled = true;
    priceGroup.style.opacity = '.5';
  } else {
    priceField.disabled = false;
    priceGroup.style.opacity = '1';
    if (priceField.value === '0') priceField.value = '';
  }

  updatePreview();
}

// ----- Live preview -----
function updatePreview() {
  const title = document.getElementById('titleField')?.value || '';
  const desc = document.getElementById('descField')?.value || '';
  const price = document.getElementById('priceField')?.value || '0';

  const previewTitle = document.getElementById('previewTitle');
  const previewDesc = document.getElementById('previewDesc');
  const previewPrice = document.getElementById('previewPrice');

  if (previewTitle) previewTitle.textContent = title || 'Your listing title';
  if (previewDesc) previewDesc.textContent = desc ? desc.substring(0, 100) + (desc.length > 100 ? '...' : '') : 'Your description will appear here...';
  if (previewPrice) {
    const p = parseFloat(price) || 0;
    const suffix = priceType === 'free' ? '' : (priceType === 'monthly' ? ' / mo' : priceType === 'per-session' ? ' / session' : '');
    previewPrice.textContent = priceType === 'free' ? 'Free' : `$${p.toFixed(2)}${suffix}`;
  }

  // Update title char count hint
  const titleField = document.getElementById('titleField');
  const titleGroup = document.getElementById('titleGroup');
  if (titleField && titleGroup) {
    const hint = titleGroup.querySelector('.hint');
    if (hint) hint.textContent = `${titleField.value.length}/80 characters — be specific and compelling`;
  }
}

// ----- File / image upload -----
function handleFileSelect(e) {
  const files = Array.from(e.target.files);
  addPreviews(files);
}

function handleDrop(e) {
  e.preventDefault();
  document.getElementById('uploadZone').classList.remove('drag-over');
  const files = Array.from(e.dataTransfer.files).filter(f => f.type.startsWith('image/'));
  addPreviews(files);
}

function addPreviews(files) {
  const container = document.getElementById('uploadPreview');
  files.slice(0, 8).forEach(file => {
    const reader = new FileReader();
    reader.onload = (ev) => {
      const thumb = document.createElement('div');
      thumb.className = 'preview-thumb';
      thumb.innerHTML = `
        <img src="${ev.target.result}" alt="preview" />
        <button class="remove-btn" onclick="this.parentElement.remove()">×</button>`;
      container.appendChild(thumb);
    };
    reader.readAsDataURL(file);
  });
}

// ----- Submit listing -----
function submitListing() {
  if (!validateStep(4)) return;

  // Simulate API call
  const formCard = document.getElementById('formCard');
  const steps = formCard.querySelectorAll('.form-step');
  const successScreen = document.getElementById('successScreen');

  // Show loader on button
  const btn = event.target.closest('button');
  btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Publishing...';
  btn.disabled = true;

  setTimeout(() => {
    steps.forEach(s => { s.style.display = 'none'; });
    successScreen.style.display = 'block';
    updateProgressBar(5); // all done
    window.scrollTo({ top: 0, behavior: 'smooth' });
    showToast('Listing published successfully!', 'success', 5000);
  }, 1800);
}
