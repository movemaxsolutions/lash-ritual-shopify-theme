/* c:\Shopify theme 2\lashes-ritual-theme\assets\theme.js */

document.addEventListener('DOMContentLoaded', () => {
  // === GLOBAL NAVIGATION & COOKIE/UTILITY DRAWER CONTROLS ===
  initNavigation();
  initSearch();
  initCartDrawer();
  initCustomCursor();
  initScrollReveal();
  initStickyCta();

  // === SECTION SPECIFIC INTERACTIVE UTILITIES ===
  initStatsCounter();
  initBeforeAfterSlider();
  initLashMappingDesigner();
  initLashFinderQuiz();
  initAftercareGame();
  initRoomClimateDial();
  initNewsletterForm();
});

// Toast notification function
function showToast(message) {
  const toast = document.getElementById('toast');
  const toastMessage = document.getElementById('toast-message');
  if (!toast || !toastMessage) return;

  toastMessage.textContent = message;
  toast.classList.remove('translate-y-20', 'opacity-0');
  toast.classList.add('translate-y-0', 'opacity-100');
  setTimeout(() => {
    toast.classList.remove('translate-y-0', 'opacity-100');
    toast.classList.add('translate-y-20', 'opacity-0');
  }, 3000);
}

// Navigation mobile drawer
function initNavigation() {
  const mobileMenuBtn = document.getElementById('mobile-menu-btn');
  const closeMobileMenuBtn = document.getElementById('close-mobile-menu');
  const mobileMenu = document.getElementById('mobile-menu');
  const mobileNavLinks = document.querySelectorAll('.mobile-nav-link');

  if (!mobileMenuBtn || !mobileMenu) return;

  const toggleMobileMenu = (isOpen) => {
    if (isOpen) {
      mobileMenu.classList.remove('opacity-0', 'pointer-events-none');
      mobileMenu.firstElementChild.classList.remove('-translate-x-full');
    } else {
      mobileMenu.classList.add('opacity-0', 'pointer-events-none');
      mobileMenu.firstElementChild.classList.add('-translate-x-full');
    }
  };

  mobileMenuBtn.addEventListener('click', () => toggleMobileMenu(true));
  if (closeMobileMenuBtn) {
    closeMobileMenuBtn.addEventListener('click', () => toggleMobileMenu(false));
  }
  mobileNavLinks.forEach(link => link.addEventListener('click', () => toggleMobileMenu(false)));

  // Click outside to close
  mobileMenu.addEventListener('click', (e) => {
    if (e.target === mobileMenu) toggleMobileMenu(false);
  });
}

// Search Modal controls
function initSearch() {
  const searchBtn = document.getElementById('search-btn');
  const closeSearchBtn = document.getElementById('close-search');
  const searchModal = document.getElementById('search-modal');
  const searchInput = document.getElementById('search-input');

  if (!searchBtn || !searchModal) return;

  const toggleSearch = (isOpen) => {
    if (isOpen) {
      searchModal.classList.remove('opacity-0', 'pointer-events-none');
      if (searchInput) searchInput.focus();
    } else {
      searchModal.classList.add('opacity-0', 'pointer-events-none');
      if (searchInput) searchInput.value = '';
    }
  };

  searchBtn.addEventListener('click', () => toggleSearch(true));
  if (closeSearchBtn) {
    closeSearchBtn.addEventListener('click', () => toggleSearch(false));
  }

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      toggleSearch(false);
    }
  });
}

// AJAX Cart Integration for Shopify
let localCartState = []; // Fallback state for local simulation if Shopify API is not active

function initCartDrawer() {
  const cartBtn = document.getElementById('cart-btn');
  const closeCartBtn = document.getElementById('close-cart');
  const cartDrawer = document.getElementById('cart-drawer');
  const continueShoppingBtn = document.getElementById('continue-shopping');

  if (!cartDrawer) return;

  const toggleCart = (isOpen) => {
    if (isOpen) {
      cartDrawer.classList.remove('opacity-0', 'pointer-events-none');
      cartDrawer.firstElementChild.classList.remove('translate-x-full');
      fetchAndRenderCart();
    } else {
      cartDrawer.classList.add('opacity-0', 'pointer-events-none');
      cartDrawer.firstElementChild.classList.add('translate-x-full');
    }
  };

  if (cartBtn) cartBtn.addEventListener('click', () => toggleCart(true));
  if (closeCartBtn) closeCartBtn.addEventListener('click', () => toggleCart(false));
  if (continueShoppingBtn) continueShoppingBtn.addEventListener('click', () => toggleCart(false));

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') toggleCart(false);
  });

  // Attach event listener for click-to-add on products
  document.addEventListener('click', (e) => {
    const quickAdd = e.target.closest('.quick-add-btn');
    if (quickAdd) {
      e.preventDefault();
      e.stopPropagation();
      const card = quickAdd.closest('.product-card');
      if (card) {
        const id = card.getAttribute('data-id');
        const name = card.getAttribute('data-name');
        const price = parseFloat(card.getAttribute('data-price'));
        const img = card.getAttribute('data-img');
        addToCart(id, name, price, img);
      }
    }
  });

  // Fetch initial cart stats
  fetchAndRenderCart();
}

function fetchAndRenderCart() {
  // Shopify Cart API Fetch
  fetch('/cart.js')
    .then(res => res.json())
    .then(data => {
      renderCartUI(data.items, data.item_count, data.total_price / 100);
    })
    .catch(() => {
      // Fallback local simulation if running static page or outside Shopify
      const totalItemsCount = localCartState.reduce((acc, curr) => acc + curr.quantity, 0);
      let subtotal = localCartState.reduce((acc, curr) => acc + (curr.price * curr.quantity), 0);
      renderCartUI(localCartState, totalItemsCount, subtotal);
    });
}

function renderCartUI(items, itemCount, subtotal) {
  const cartItemsContainer = document.getElementById('cart-items-container');
  const cartEmptyState = document.getElementById('cart-empty-state');
  const cartFooter = document.getElementById('cart-footer');
  const cartCountEl = document.getElementById('cart-count');
  const cartBadgeEl = document.getElementById('cart-badge');
  const cartSubtotalEl = document.getElementById('cart-subtotal');

  if (!cartItemsContainer) return;

  // Clear current items
  const currentItems = cartItemsContainer.querySelectorAll('.cart-item');
  currentItems.forEach(el => el.remove());

  // Update badges
  if (cartCountEl) cartCountEl.textContent = itemCount;
  if (cartBadgeEl) {
    cartBadgeEl.textContent = itemCount;
    if (itemCount > 0) {
      cartBadgeEl.classList.remove('scale-0');
      cartBadgeEl.classList.add('scale-100');
    } else {
      cartBadgeEl.classList.remove('scale-100');
      cartBadgeEl.classList.add('scale-0');
    }
  }

  // Handle empty state vs items
  if (itemCount > 0) {
    if (cartEmptyState) cartEmptyState.classList.add('hidden');
    if (cartFooter) cartFooter.classList.remove('hidden');
  } else {
    if (cartEmptyState) cartEmptyState.classList.remove('hidden');
    if (cartFooter) cartFooter.classList.add('hidden');
  }

  // Append items
  items.forEach((item, index) => {
    // Standardize variables for Shopify API response vs Local state structure
    const id = item.key || item.id;
    const title = item.title || item.name;
    const price = (item.price / 100) || item.price;
    const finalPrice = item.final_line_price ? (item.final_line_price / 100) : (price * item.quantity);
    const imgUrl = item.image || item.img || '';

    const cartItemHTML = `
      <div class="cart-item flex items-center justify-between space-x-4 pb-4 border-b border-zinc-900" data-id="${id}">
        <img src="${imgUrl}" alt="${title}" class="h-16 w-16 object-cover bg-zinc-900 rounded border border-zinc-800">
        <div class="flex-grow">
          <h4 class="text-sm font-semibold text-zinc-100">${title}</h4>
          <span class="text-xs text-brandPink font-bold">$${price.toFixed(2)}</span>
          <div class="flex items-center space-x-3 mt-2">
            <button onclick="window.changeCartQuantity('${id}', ${item.quantity - 1}, ${index})" class="text-zinc-500 hover:text-white transition-colors text-xs font-black px-1.5 py-0.5 border border-zinc-800 rounded">-</button>
            <span class="text-xs text-zinc-300">${item.quantity}</span>
            <button onclick="window.changeCartQuantity('${id}', ${item.quantity + 1}, ${index})" class="text-zinc-500 hover:text-white transition-colors text-xs font-black px-1.5 py-0.5 border border-zinc-800 rounded">+</button>
          </div>
        </div>
        <button onclick="window.removeCartItem('${id}', ${index})" class="text-zinc-600 hover:text-rose-400 transition-colors" aria-label="Remove item">
          <svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
        </button>
      </div>
    `;
    cartItemsContainer.insertAdjacentHTML('beforeend', cartItemHTML);
  });

  if (cartSubtotalEl) {
    cartSubtotalEl.textContent = `$${subtotal.toFixed(2)}`;
  }
}

// Global addToCart
window.addToCart = function(variantId, name, price, img) {
  fetch('/cart/add.js', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ id: variantId, quantity: 1 })
  })
  .then(res => res.json())
  .then(() => {
    fetchAndRenderCart();
    showToast(`${name} added to your ritual bag.`);
    const cartDrawer = document.getElementById('cart-drawer');
    if (cartDrawer) {
      cartDrawer.classList.remove('opacity-0', 'pointer-events-none');
      cartDrawer.firstElementChild.classList.remove('translate-x-full');
    }
  })
  .catch(() => {
    // Fallback simulated logic for preview
    const existing = localCartState.find(i => i.id === variantId);
    if (existing) {
      existing.quantity += 1;
    } else {
      localCartState.push({ id: variantId, name, price, img, quantity: 1 });
    }
    fetchAndRenderCart();
    showToast(`${name} added to your ritual bag.`);
    const cartDrawer = document.getElementById('cart-drawer');
    if (cartDrawer) {
      cartDrawer.classList.remove('opacity-0', 'pointer-events-none');
      cartDrawer.firstElementChild.classList.remove('translate-x-full');
    }
  });
};

window.changeCartQuantity = function(variantId, newQty, localIndex) {
  fetch('/cart/change.js', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ id: variantId, quantity: newQty })
  })
  .then(res => res.json())
  .then(() => {
    fetchAndRenderCart();
  })
  .catch(() => {
    if (newQty <= 0) {
      localCartState.splice(localIndex, 1);
    } else {
      localCartState[localIndex].quantity = newQty;
    }
    fetchAndRenderCart();
  });
};

window.removeCartItem = function(variantId, localIndex) {
  window.changeCartQuantity(variantId, 0, localIndex);
};

// Custom cursor trail for desktop
function initCustomCursor() {
  const cursor = document.getElementById('cursor');
  const cursorFollower = document.getElementById('cursor-follower');
  if (!cursor || !cursorFollower) return;

  let mouseX = 0, mouseY = 0;
  let followerX = 0, followerY = 0;

  window.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    
    cursor.style.left = mouseX + 'px';
    cursor.style.top = mouseY + 'px';
  });

  function updateFollowerPosition() {
    const dx = mouseX - followerX;
    const dy = mouseY - followerY;
    
    followerX += dx * 0.15;
    followerY += dy * 0.15;
    
    cursorFollower.style.left = followerX + 'px';
    cursorFollower.style.top = followerY + 'px';
    
    requestAnimationFrame(updateFollowerPosition);
  }
  
  requestAnimationFrame(updateFollowerPosition);

  // Attach hover styles for interactive elements
  const refreshHoverables = () => {
    const interactives = document.querySelectorAll('a, button, input[type="range"], select, .product-card, [onclick]');
    interactives.forEach(el => {
      // Remove to prevent duplicates
      el.removeEventListener('mouseenter', addHoverClass);
      el.removeEventListener('mouseleave', removeHoverClass);

      el.addEventListener('mouseenter', addHoverClass);
      el.addEventListener('mouseleave', removeHoverClass);
    });
  };

  function addHoverClass() {
    cursor.classList.add('custom-cursor-hover');
    cursorFollower.classList.add('custom-cursor-follower-hover');
  }

  function removeHoverClass() {
    cursor.classList.remove('custom-cursor-hover');
    cursorFollower.classList.remove('custom-cursor-follower-hover');
  }

  refreshHoverables();
  // Expose it globally to trigger on dynamic render
  window.refreshCursorHoverables = refreshHoverables;
}

// Scroll reveal mechanics
function initScrollReveal() {
  const revealElements = document.querySelectorAll('.reveal');
  if (revealElements.length === 0) return;

  function checkReveal() {
    const triggerBottom = window.innerHeight * 0.88;
    revealElements.forEach(el => {
      const boxTop = el.getBoundingClientRect().top;
      if (boxTop < triggerBottom) {
        el.classList.add('active');
      }
    });
  }

  window.addEventListener('scroll', checkReveal, { passive: true });
  checkReveal(); // initial trigger
}

// Sticky CTA Bar past hero
function initStickyCta() {
  const stickyCta = document.getElementById('sticky-cta');
  const heroSection = document.querySelector('section.relative.h-\\[85vh\\]') || document.querySelector('.hero-banner-section');
  
  if (!stickyCta || !heroSection) return;

  function handleStickyCta() {
    const heroBottom = heroSection.getBoundingClientRect().bottom;
    if (heroBottom < 0) {
      stickyCta.classList.add('visible');
    } else {
      stickyCta.classList.remove('visible');
    }
  }
  window.addEventListener('scroll', handleStickyCta, { passive: true });
}

// Animated stats counters
function initStatsCounter() {
  const statsSection = document.getElementById('stats-section');
  if (!statsSection) return;

  let statsAnimated = false;

  function animateCounter(el) {
    const target = parseFloat(el.dataset.target);
    const suffix = el.dataset.suffix || '';
    const decimals = parseInt(el.dataset.decimal || '0');
    const duration = 2000;
    let start = null;
    function step(ts) {
      if (!start) start = ts;
      const progress = Math.min((ts - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3); // ease out cubic
      const current = eased * target;
      el.textContent = (decimals > 0 ? current.toFixed(decimals) : Math.floor(current).toLocaleString()) + suffix;
      if (progress < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  function checkStatsCounter() {
    if (statsAnimated) return;
    const rect = statsSection.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.85) {
      statsAnimated = true;
      document.querySelectorAll('.stat-number[data-target]').forEach(animateCounter);
    }
  }
  window.addEventListener('scroll', checkStatsCounter, { passive: true });
  checkStatsCounter();
}

// Before/After comparison image slider
function initBeforeAfterSlider() {
  const sliderContainer = document.getElementById('before-after-slider');
  const sliderHandle = document.getElementById('slider-handle');
  const afterImgClip = document.getElementById('after-img-clip');

  if (!sliderContainer || !sliderHandle || !afterImgClip) return;

  let isDragging = false;

  const updateSlider = (clientX) => {
    const rect = sliderContainer.getBoundingClientRect();
    const posX = clientX - rect.left;
    let percentage = (posX / rect.width) * 100;
    
    percentage = Math.max(0, Math.min(100, percentage));
    
    sliderHandle.style.left = `${percentage}%`;
    afterImgClip.style.clipPath = `inset(0 0 0 ${percentage}%)`;
  };

  sliderHandle.addEventListener('mousedown', () => { isDragging = true; });
  window.addEventListener('mouseup', () => { isDragging = false; });
  window.addEventListener('mousemove', (e) => {
    if (!isDragging) return;
    updateSlider(e.clientX);
  });

  sliderHandle.addEventListener('touchstart', () => { isDragging = true; });
  window.addEventListener('touchend', () => { isDragging = false; });
  window.addEventListener('touchmove', (e) => {
    if (!isDragging) return;
    if (e.touches.length > 0) {
      updateSlider(e.touches[0].clientX);
    }
  });
}

// Procedural Audio engine for click sounds (metallic tweezer clicks, soft glue plops, foam fizz)
let audioCtx = null;
function initAudioContext() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
}

window.playAsmrSound = function(type) {
  try {
    initAudioContext();
    if (audioCtx.state === 'suspended') {
      audioCtx.resume();
    }
    
    const time = audioCtx.currentTime;
    
    if (type === 'tweezer') {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      
      osc.type = 'sine';
      osc.frequency.setValueAtTime(3800, time);
      osc.frequency.exponentialRampToValueAtTime(1200, time + 0.04);
      
      gain.gain.setValueAtTime(0.2, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + 0.04);
      
      osc.start(time);
      osc.stop(time + 0.05);
    } else if (type === 'glue') {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      
      osc.type = 'sine';
      osc.frequency.setValueAtTime(150, time);
      osc.frequency.exponentialRampToValueAtTime(320, time + 0.1);
      
      gain.gain.setValueAtTime(0.3, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + 0.1);
      
      osc.start(time);
      osc.stop(time + 0.12);
    } else if (type === 'foam') {
      const bufferSize = audioCtx.sampleRate * 0.12;
      const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      
      const noise = audioCtx.createBufferSource();
      noise.buffer = buffer;
      
      const filter = audioCtx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 5500;
      filter.Q.value = 1.2;
      
      const gain = audioCtx.createGain();
      gain.gain.setValueAtTime(0.12, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + 0.12);
      
      noise.connect(filter);
      filter.connect(gain);
      gain.connect(audioCtx.destination);
      
      noise.start(time);
      noise.stop(time + 0.13);
    }
  } catch(e) {
    // Ignore audio context errors silently
  }
};

// High-Fidelity Lash Map Designer (SVG generation and interactive sliders)
let mapSectorLengths = [9, 11, 13, 14, 15];
let mapCurlProfile = "D";

function initLashMappingDesigner() {
  const lashMapSection = document.getElementById('lash-map-section');
  if (!lashMapSection) return;

  // Initial draw
  drawEyelashes();

  // Expose methods to window for onclick bindings
  window.updateMappingSlider = function(zoneIndex, value) {
    mapSectorLengths[zoneIndex - 1] = parseInt(value);
    const lenVal = document.getElementById(`len-val-${zoneIndex}`);
    const zoneTag = document.getElementById(`zone-tag-${zoneIndex}`);
    if (lenVal) lenVal.textContent = `${value}mm`;
    if (zoneTag) zoneTag.textContent = `${value}mm`;
    drawEyelashes();
  };

  window.selectCurlProfile = function(curl) {
    mapCurlProfile = curl;
    document.querySelectorAll('.curl-btn').forEach(btn => {
      btn.classList.remove('bg-brandPink', 'text-black', 'font-black');
      btn.classList.add('bg-zinc-900', 'text-zinc-400');
    });
    const activeBtn = document.getElementById(`curl-${curl}`);
    if (activeBtn) {
      activeBtn.classList.remove('bg-zinc-900', 'text-zinc-400');
      activeBtn.classList.add('bg-brandPink', 'text-black', 'font-black');
    }

    const visualizerCurl = document.getElementById('visualizer-curl-profile');
    if (visualizerCurl) visualizerCurl.textContent = `${curl} Curl`;
    drawEyelashes();
  };

  window.applyMapPreset = function(type) {
    let lengths = [];
    let name = "";
    if (type === 'cat') {
      lengths = [8, 10, 12, 14, 15];
      name = "Cat Eye Preset";
    } else if (type === 'doll') {
      lengths = [9, 11, 14, 14, 11];
      name = "Doll Eye Preset";
    } else if (type === 'squirrel') {
      lengths = [8, 11, 14, 12, 9];
      name = "Squirrel Preset";
    } else if (type === 'wispy') {
      lengths = [9, 12, 14, 15, 11];
      name = "Kim K Wispy Preset";
    }

    document.querySelectorAll('.preset-btn').forEach(btn => {
      btn.classList.remove('bg-brandPink', 'text-black');
      btn.classList.add('bg-zinc-900', 'text-zinc-300');
    });
    
    // Fallback to active event target styling
    if (event && event.target) {
      event.target.classList.remove('bg-zinc-900', 'text-zinc-300');
      event.target.classList.add('bg-brandPink', 'text-black');
    }

    mapSectorLengths = lengths;
    const styleNameEl = document.getElementById('visualizer-style-name');
    if (styleNameEl) styleNameEl.textContent = name;
    
    for (let i = 1; i <= 5; i++) {
      const slider = document.getElementById(`len-slider-${i}`);
      const valEl = document.getElementById(`len-val-${i}`);
      const tagEl = document.getElementById(`zone-tag-${i}`);
      if (slider) slider.value = lengths[i-1];
      if (valEl) valEl.textContent = `${lengths[i-1]}mm`;
      if (tagEl) tagEl.textContent = `${lengths[i-1]}mm`;
    }

    drawEyelashes();
  };

  // Lash card export handlers
  window.openShareMapModal = function() {
    const modal = document.getElementById('share-map-modal');
    if (!modal) return;
    const styleName = document.getElementById('visualizer-style-name').textContent;
    
    const cardTitle = document.getElementById('card-preset-title');
    const cardCurl = document.getElementById('card-curl-profile');
    if (cardTitle) cardTitle.textContent = styleName;
    if (cardCurl) cardCurl.textContent = `${mapCurlProfile} Curl Profile`;
    
    for (let i = 1; i <= 5; i++) {
      const cardZ = document.getElementById(`card-z-${i}`);
      if (cardZ) cardZ.textContent = `${mapSectorLengths[i-1]}mm`;
    }
    
    modal.classList.remove('opacity-0', 'pointer-events-none');
  };
  
  window.closeShareMapModal = function() {
    const modal = document.getElementById('share-map-modal');
    if (modal) modal.classList.add('opacity-0', 'pointer-events-none');
  };

  window.downloadLashCardMock = function() {
    showToast('📥 Lash Card PDF generated & saved locally.');
    closeShareMapModal();
  };

  window.copyRitualShareCode = function() {
    const code = `LR-${mapCurlProfile}-${mapSectorLengths.join("-")}`;
    navigator.clipboard.writeText(code).then(() => {
      showToast(`📋 Copied share code: ${code}`);
    });
    closeShareMapModal();
  };

  // Image hotspots lookup toggles
  window.toggleHotspot = function(tooltipId) {
    const allTooltips = document.querySelectorAll('.hotspot-tooltip');
    allTooltips.forEach(t => {
      if (t.id !== tooltipId) {
        t.classList.add('opacity-0', 'scale-95', 'pointer-events-none');
      }
    });

    const tooltip = document.getElementById(tooltipId);
    if (tooltip) {
      tooltip.classList.toggle('opacity-0');
      tooltip.classList.toggle('scale-95');
      tooltip.classList.toggle('pointer-events-none');
    }
  };

  // Click outside hotspot closes tooltips
  document.addEventListener('click', (e) => {
    if (!e.target.closest('[onclick^="toggleHotspot"]') && !e.target.closest('.hotspot-tooltip')) {
      document.querySelectorAll('.hotspot-tooltip').forEach(t => {
        t.classList.add('opacity-0', 'scale-95', 'pointer-events-none');
      });
    }
  });

  // Hotspot quick-add triggers
  document.querySelectorAll('.quick-add-from-hotspot').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const id = btn.getAttribute('data-id');
      const name = btn.getAttribute('data-name');
      const price = parseFloat(btn.getAttribute('data-price'));
      const img = btn.getAttribute('data-img');
      addToCart(id, name, price, img);
      document.querySelectorAll('.hotspot-tooltip').forEach(t => {
        t.classList.add('opacity-0', 'scale-95', 'pointer-events-none');
      });
    });
  });
}

function drawEyelashes() {
  const lashGroup = document.getElementById('lash-group');
  if (!lashGroup) return;
  lashGroup.innerHTML = '';

  const p0 = {x: 60, y: 110};
  const p1 = {x: 130, y: 65};
  const p2 = {x: 270, y: 65};
  const p3 = {x: 340, y: 110};

  function getBezierPoint(t) {
    const mt = 1 - t;
    const mt2 = mt * mt;
    const mt3 = mt2 * mt;
    const t2 = t * t;
    const t3 = t2 * t;

    const x = mt3 * p0.x + 3 * mt2 * t * p1.x + 3 * mt * t2 * p2.x + t3 * p3.x;
    const y = mt3 * p0.y + 3 * mt2 * t * p1.y + 3 * mt * t2 * p2.y + t3 * p3.y;
    return {x, y};
  }

  const numLashes = 48;
  for (let i = 0; i < numLashes; i++) {
    const t = 0.05 + (0.9 * (i / numLashes));
    const startPt = getBezierPoint(t);
    
    const zoneIndex = Math.min(4, Math.floor(t * 5));
    const lashLengthVal = mapSectorLengths[zoneIndex];

    let lengthScale = lashLengthVal * 2.2;
    
    const styleNameEl = document.getElementById('visualizer-style-name');
    const styleName = styleNameEl ? styleNameEl.textContent : "";
    const isWispy = styleName.includes("Wispy");
    if (isWispy && i % 4 === 0) {
      lengthScale += 8;
    }

    let curlFactorX = -12;
    let curlFactorY = -lengthScale;
    
    if (mapCurlProfile === 'C') {
      curlFactorX = (t - 0.5) * -15;
      curlFactorY = -lengthScale * 0.9;
    } else if (mapCurlProfile === 'CC') {
      curlFactorX = (t - 0.5) * -20;
      curlFactorY = -lengthScale * 0.95;
    } else if (mapCurlProfile === 'D') {
      curlFactorX = (t - 0.5) * -25;
      curlFactorY = -lengthScale * 1.05;
    } else if (mapCurlProfile === 'L') {
      curlFactorX = -8;
      curlFactorY = -lengthScale * 0.85;
    }

    const controlX = startPt.x + curlFactorX * 0.5;
    const controlY = startPt.y + curlFactorY * 0.4;
    const endX = startPt.x + curlFactorX;
    const endY = startPt.y + curlFactorY;

    const pathData = `M ${startPt.x} ${startPt.y} Q ${controlX} ${controlY} ${endX} ${endY}`;
    
    const pathNode = document.createElementNS("http://www.w3.org/2000/svg", "path");
    pathNode.setAttribute("d", pathData);
    pathNode.setAttribute("stroke-width", isWispy && i % 4 === 0 ? "2.2" : "1.2");
    pathNode.setAttribute("stroke", isWispy && i % 4 === 0 ? "#ffffff" : "#F98C9B");
    pathNode.setAttribute("stroke-opacity", isWispy && i % 4 === 0 ? "1" : "0.8");
    
    lashGroup.appendChild(pathNode);
  }
}

// Interactive Lash Finder Quiz
let quizAnswers = {};

function initLashFinderQuiz() {
  const quizSec = document.getElementById('quiz-section');
  if (!quizSec) return;

  window.nextQuizQuestion = function(currentStep, answer) {
    quizAnswers[`step${currentStep}`] = answer;
    document.getElementById(`q-slide-${currentStep}`).classList.add('hidden');
    document.getElementById(`q-slide-${currentStep + 1}`).classList.remove('hidden');
  };

  window.finishQuiz = function(answer) {
    quizAnswers['step3'] = answer;
    document.getElementById('q-slide-3').classList.add('hidden');
    
    const resultSlide = document.getElementById('q-slide-result');
    const resultTitle = document.getElementById('quiz-result-title');
    const resultImg = document.getElementById('quiz-result-img');
    const resultDesc = document.getElementById('quiz-result-desc');
    const resultPrice = document.getElementById('quiz-result-price');
    const addToBagBtn = document.getElementById('quiz-add-to-bag');

    if (!resultSlide || !resultTitle) return;

    let recommendedProduct = {};

    // Quiz evaluation branch logic
    if (quizAnswers.step2 === 'novice') {
      if (quizAnswers.step3 === 'dcurl') {
        recommendedProduct = {
          id: 'p1',
          name: 'Ritual Silk Lash Tray',
          price: 22.00,
          img: 'https://cdn.shopify.com/s/files/1/0000/0000/t/1/assets/lash_trays.png', // Fallback template link
          desc: 'A gorgeous D-Curl tray to create soft yet voluminous lashes. Perfect for intermediate technicians building their sets.'
        };
      } else {
        recommendedProduct = {
          id: 'p4',
          name: 'Cleanse Ritual Lash Shampoo',
          price: 18.00,
          img: 'https://cdn.shopify.com/s/files/1/0000/0000/t/1/assets/lash_cleanser.png',
          desc: 'Gentle, hypoallergenic lash bath shampoo ideal for cleaning lashes before sets and keeping client lashes clean.'
        };
      }
    } else { // master
      if (quizAnswers.step1 === 'dramatic') {
        recommendedProduct = {
          id: 'p2',
          name: 'Elite Retentive Adhesive',
          price: 45.00,
          img: 'https://cdn.shopify.com/s/files/1/0000/0000/t/1/assets/lash_adhesive.png',
          desc: 'Ultra-fast 0.5s dry time lash extension adhesive glue. Ideal for master speed artists seeking up to 8 weeks retention.'
        };
      } else {
        recommendedProduct = {
          id: 'p3',
          name: 'Black Velvet Boot Tweezers',
          price: 32.00,
          img: 'https://cdn.shopify.com/s/files/1/0000/0000/t/1/assets/lash_tweezers.png',
          desc: 'Precision boot tweezers crafted for making volume fans easily. Hand-tested for optimal lash extension pick-up.'
        };
      }
    }

    // Attempt to parse dynamic asset paths if available globally
    if (window.LashAssets) {
      if (recommendedProduct.id === 'p1' && window.LashAssets.trays) recommendedProduct.img = window.LashAssets.trays;
      if (recommendedProduct.id === 'p2' && window.LashAssets.adhesive) recommendedProduct.img = window.LashAssets.adhesive;
      if (recommendedProduct.id === 'p3' && window.LashAssets.tweezers) recommendedProduct.img = window.LashAssets.tweezers;
      if (recommendedProduct.id === 'p4' && window.LashAssets.cleanser) recommendedProduct.img = window.LashAssets.cleanser;
    }

    resultTitle.textContent = recommendedProduct.name;
    if (resultImg) resultImg.src = recommendedProduct.img;
    if (resultDesc) resultDesc.textContent = recommendedProduct.desc;
    if (resultPrice) resultPrice.textContent = `$${recommendedProduct.price.toFixed(2)}`;
    
    addToBagBtn.onclick = () => {
      addToCart(recommendedProduct.id, recommendedProduct.name, recommendedProduct.price, recommendedProduct.img);
    };

    resultSlide.classList.remove('hidden');
  };

  window.resetQuiz = function() {
    quizAnswers = {};
    document.getElementById('q-slide-result').classList.add('hidden');
    document.getElementById('q-slide-3').classList.add('hidden');
    document.getElementById('q-slide-2').classList.add('hidden');
    document.getElementById('q-slide-1').classList.remove('hidden');
  };
}

// Slay or Nay aftercare game
let gameStep = 1;
let gameScore = 0;
const gameAnswers = { 1: 'nay', 2: 'slay', 3: 'nay', 4: 'nay' };

function initAftercareGame() {
  const gameSec = document.getElementById('retention-game-section');
  if (!gameSec) return;

  window.handleGameChoice = function(choice) {
    if (choice === gameAnswers[gameStep]) {
      gameScore += 1;
      showToast('Correct! Retention locks active.');
      window.playAsmrSound('tweezer');
    } else {
      showToast('Incorrect choice! Bond strength compromised.');
      window.playAsmrSound('glue');
    }

    document.getElementById(`g-card-${gameStep}`).classList.add('hidden');
    gameStep += 1;
    
    const stepCounter = document.getElementById('game-step-counter');
    const scoreCounter = document.getElementById('game-score-counter');

    if (gameStep <= 4) {
      document.getElementById(`g-card-${gameStep}`).classList.remove('hidden');
      if (stepCounter) stepCounter.textContent = `Card ${gameStep} of 4`;
      if (scoreCounter) scoreCounter.textContent = `Score: ${gameScore}`;
    } else {
      document.getElementById('g-card-result').classList.remove('hidden');
      document.getElementById('game-actions').classList.add('hidden');
      
      if (stepCounter) stepCounter.textContent = "Complete";
      if (scoreCounter) scoreCounter.textContent = `Final Score: ${gameScore}/4`;

      const resultTier = document.getElementById('game-result-tier');
      const resultDesc = document.getElementById('game-result-desc');

      if (resultTier && resultDesc) {
        if (gameScore === 4) {
          resultTier.textContent = "8-WEEK RETENTION ELITE";
          resultDesc.textContent = "Flawless rules! You know exactly how to manage aftercare guidance to lock in lashes for up to 8 weeks. A true master of client retention.";
        } else if (gameScore >= 2) {
          resultTier.textContent = "RETENTION SPECIALIST";
          resultDesc.textContent = "Decent knowledge! You understand the basics, but refine your aftercare guidance on moisture control and physical friction to optimize bond longevity.";
        } else {
          resultTier.textContent = "RETENTION APPRENTICE";
          resultDesc.textContent = "Attention required. Physical friction, heavy oils, and premature moisture exposure are compromising your adhesive bonds. Review your aftercare instructions to prevent early shedding.";
        }
      }
    }
  };

  window.resetGame = function() {
    gameStep = 1;
    gameScore = 0;
    
    const resultCard = document.getElementById('g-card-result');
    if (resultCard) resultCard.classList.add('hidden');
    
    for (let i = 1; i <= 4; i++) {
      const card = document.getElementById(`g-card-${i}`);
      if (card) card.classList.add('hidden');
    }
    
    const firstCard = document.getElementById('g-card-1');
    const actions = document.getElementById('game-actions');
    if (firstCard) firstCard.classList.remove('hidden');
    if (actions) actions.classList.remove('hidden');
    
    const stepCounter = document.getElementById('game-step-counter');
    const scoreCounter = document.getElementById('game-score-counter');
    if (stepCounter) stepCounter.textContent = "Card 1 of 4";
    if (scoreCounter) scoreCounter.textContent = "Score: 0";
  };
}

// Room climate calculator
function initRoomClimateDial() {
  const canvas = document.getElementById('climate-gauge-canvas');
  if (!canvas) return;

  window.updateClimateCalculator = function() {
    const tempVal = parseInt(document.getElementById('calc-temp-slider').value);
    const humidVal = parseInt(document.getElementById('calc-humid-slider').value);
    
    const tempEl = document.getElementById('calc-temp-val');
    const humidEl = document.getElementById('calc-humid-val');
    const vitalTemp = document.getElementById('vital-temp-val');
    const vitalHumid = document.getElementById('vital-humid-val');

    if (tempEl) tempEl.textContent = `${tempVal}°F`;
    if (humidEl) humidEl.textContent = `${humidVal}% RH`;
    if (vitalTemp) vitalTemp.textContent = `${tempVal}°F`;
    if (vitalHumid) vitalHumid.textContent = `${humidVal}% RH`;

    let baseSpeed = 1.0;
    const humDiff = humidVal - 50;
    baseSpeed -= (humDiff * 0.015);
    
    const tempDiff = tempVal - 72;
    baseSpeed -= (tempDiff * 0.01);
    
    let speed = Math.max(0.1, Math.min(4.0, baseSpeed));
    const speedEl = document.getElementById('gauge-curing-index');
    if (speedEl) speedEl.textContent = `${speed.toFixed(1)}s`;

    const vibeBadge = document.getElementById('gauge-vibe-badge');
    const diagnosisText = document.getElementById('calc-diagnosis-text');
    
    let badgeText = "PERFECT VIBE";
    let badgeBg = "bg-brandPink";
    let badgeTextColor = "text-black";
    let diagnosis = "Your lash room is currently at peak parameters. Adhesive dry time is highly stable at 0.5s - 1.0s. Retention will be maximum.";
    let themeColor = "#F98C9B";

    if (humidVal < 30) {
      badgeText = "TOO DRY";
      badgeBg = "bg-blue-500";
      badgeTextColor = "text-white";
      diagnosis = "Adhesive dries too slow (above 2.5s). High risk of lashes leaning or stickies forming between lashes. Use a humidifier or a faster adhesive.";
      themeColor = "#3b82f6";
    } else if (humidVal > 68) {
      badgeText = "TOO HUMID";
      badgeBg = "bg-red-500";
      badgeTextColor = "text-white";
      diagnosis = "Adhesive shock-cures instantly (0.1s-0.2s). Forms a brittle bond, meaning lashes will pop off when brushed. Turn on air conditioning or use a dehumidifier.";
      themeColor = "#ef4444";
    } else if (tempVal > 80) {
      badgeText = "TOO HOT";
      badgeBg = "bg-orange-500";
      badgeTextColor = "text-white";
      diagnosis = "Excessive heat speeds up glue reactivity. Curing is unstable, and fumes will be stronger, causing client tearing. Cool the room down to 72°F.";
      themeColor = "#f97316";
    }

    if (vibeBadge) {
      vibeBadge.textContent = badgeText;
      vibeBadge.className = `text-[9px] font-black tracking-widest uppercase ${badgeTextColor} ${badgeBg} px-2.5 py-0.5 rounded-full mt-3 pink-glow-sm`;
    }
    if (diagnosisText) diagnosisText.textContent = diagnosis;

    drawGaugeArc(speed, themeColor);
  };

  function drawGaugeArc(speed, color) {
    const gCtx = canvas.getContext('2d');
    gCtx.clearRect(0, 0, canvas.width, canvas.height);
    const cx = canvas.width / 2;
    const cy = canvas.height / 2;
    const radius = 95;

    gCtx.strokeStyle = '#18181b';
    gCtx.lineWidth = 8;
    gCtx.lineCap = 'round';
    gCtx.beginPath();
    gCtx.arc(cx, cy, radius, 0.75 * Math.PI, 2.25 * Math.PI);
    gCtx.stroke();

    const fraction = (4.0 - speed) / (4.0 - 0.1);
    const endAngle = 0.75 * Math.PI + (1.5 * Math.PI * fraction);

    gCtx.strokeStyle = color;
    gCtx.lineWidth = 8;
    gCtx.lineCap = 'round';
    gCtx.shadowBlur = 15;
    gCtx.shadowColor = color;
    gCtx.beginPath();
    gCtx.arc(cx, cy, radius, 0.75 * Math.PI, endAngle);
    gCtx.stroke();
    gCtx.shadowBlur = 0;
  }

  // Initial update
  updateClimateCalculator();
}

// Newsletter submit simulation
function initNewsletterForm() {
  const form = document.getElementById('newsletter-form');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const emailEl = document.getElementById('newsletter-email');
    if (!emailEl) return;
    const email = emailEl.value;
    showToast(`Welcome to the Ritual! 10% discount sent to: ${email}`);
    form.reset();
  });
}

// Review Carousel Slider Logic (for Testimonials)
window.slideCarousel = function(direction) {
  const reviewsCarousel = document.getElementById('reviews-carousel');
  if (!reviewsCarousel) return;
  const scrollAmount = 320;
  reviewsCarousel.scrollBy({
    left: direction * scrollAmount,
    behavior: 'smooth'
  });
};

// Accordion FAQ Toggles
window.toggleAccordion = function(faqId) {
  const accordion = document.getElementById(faqId);
  const icon = document.getElementById(`${faqId}-icon`);
  if (!accordion || !icon) return;
  
  if (accordion.style.maxHeight === '' || accordion.style.maxHeight === '0px') {
    accordion.style.maxHeight = accordion.scrollHeight + 'px';
    icon.textContent = '-';
    icon.classList.add('rotate-180');
  } else {
    accordion.style.maxHeight = '0px';
    icon.textContent = '+';
    icon.classList.remove('rotate-180');
  }
};
