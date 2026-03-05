/* =============================================
   CHICKPET — Listing Detail Page JS
   ============================================= */

// Session option selection
document.querySelectorAll('.session-opt').forEach(opt => {
  opt.addEventListener('click', () => {
    document.querySelectorAll('.session-opt').forEach(o => o.classList.remove('selected'));
    opt.classList.add('selected');

    const price = opt.querySelector('.s-price')?.textContent || '';
    const label = opt.querySelector('.s-label')?.textContent || '';
    showToast(`Package selected: ${label} — ${price}`, 'info', 2000);
  });
});
