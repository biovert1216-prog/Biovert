/**
 * BioVert - Core JavaScript Logic
 * Includes Header Scroll, Mobile Menu, Scroll Reveal, Stats Counter, Accordions, Gallery Switcher, and Quick View Modals
 */

document.addEventListener('DOMContentLoaded', () => {
  initHeader();
  initMobileMenu();
  initSmoothScrolling();
  initScrollReveal();
  initStatsCounter();
  initAccordions();
  initTabs();
  initGallerySwitcher();
  initProductFilter();
  initQuickView();
  initProductLightbox();
});

/* --- Header Scroll Effect --- */
function initHeader() {
  const header = document.querySelector('.header');
  if (!header) return;
  
  const handleScroll = () => {
    if (window.scrollY > 50) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  };
  
  window.addEventListener('scroll', handleScroll);
  handleScroll(); // Check initially
}

/* --- Mobile Menu Drawer --- */
function initSmoothScrolling() {
  const navLinks = document.querySelectorAll('.nav-menu .nav-link');

  const scrollToTarget = (targetId) => {
    const target = document.getElementById(targetId);
    if (!target) return false;

    const headerHeight = document.querySelector('.header')?.offsetHeight || 0;
    const top = target.getBoundingClientRect().top + window.scrollY - headerHeight - 12;
    window.scrollTo({ top, behavior: 'smooth' });
    return true;
  };

  const getPathKey = (path) => {
    const normalized = (path || '').replace(/\\/g, '/').replace(/^\/+/, '');
    return normalized === '' ? 'index.html' : normalized;
  };

  const closeMenu = () => {
    const menu = document.querySelector('.nav-menu');
    const toggleBtn = document.querySelector('.mobile-toggle');
    const overlay = document.querySelector('.mobile-nav-overlay');

    if (menu) menu.classList.remove('active');
    if (overlay) overlay.classList.remove('active');
    document.body.classList.remove('menu-open');

    if (toggleBtn) {
      const icon = toggleBtn.querySelector('i');
      if (icon) {
        icon.classList.add('fa-bars');
        icon.classList.remove('fa-times');
      }
    }
  };

  const handleNavigation = (event, link) => {
    const href = link.getAttribute('href');
    if (!href) return;

    const currentUrl = new URL(window.location.href);
    const targetUrl = new URL(href, currentUrl.href);
    const targetHash = targetUrl.hash.replace('#', '');
    const currentPath = getPathKey(currentUrl.pathname);
    const targetPath = getPathKey(targetUrl.pathname);
    const isSamePage = targetPath === currentPath;

    if (targetHash) {
      event.preventDefault();

      if (isSamePage) {
        if (!scrollToTarget(targetHash)) {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      } else {
        sessionStorage.setItem('biovert-nav-target', targetHash);
        window.location.assign(targetUrl.href);
      }
    } else {
      event.preventDefault();

      if (isSamePage) {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        window.location.assign(targetUrl.href);
      }
    }

    closeMenu();
  };

  navLinks.forEach((link) => {
    link.addEventListener('click', (event) => handleNavigation(event, link));
  });

  const pendingTarget = sessionStorage.getItem('biovert-nav-target');
  if (pendingTarget) {
    sessionStorage.removeItem('biovert-nav-target');
    window.setTimeout(() => {
      scrollToTarget(pendingTarget);
    }, 250);
  } else if (window.location.hash) {
    const initialHash = window.location.hash.replace('#', '');
    window.setTimeout(() => {
      scrollToTarget(initialHash);
    }, 250);
  }
}

function initMobileMenu() {
  const toggleBtn = document.querySelector('.mobile-toggle');
  const navMenu = document.querySelector('.nav-menu');
  const overlay = document.createElement('div');
  overlay.className = 'mobile-nav-overlay';
  document.body.appendChild(overlay);
  
  if (!toggleBtn || !navMenu) return;
  
  const closeMenu = () => {
    navMenu.classList.remove('active');
    overlay.classList.remove('active');
    document.body.classList.remove('menu-open');
    const icon = toggleBtn.querySelector('i');
    if (icon) {
      icon.classList.add('fa-bars');
      icon.classList.remove('fa-times');
    }
  };

  const openMenu = () => {
    navMenu.classList.add('active');
    overlay.classList.add('active');
    document.body.classList.add('menu-open');
    const icon = toggleBtn.querySelector('i');
    if (icon) {
      icon.classList.remove('fa-bars');
      icon.classList.add('fa-times');
    }
  };
  
  toggleBtn.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (navMenu.classList.contains('active')) {
      closeMenu();
    } else {
      openMenu();
    }
  });

  overlay.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    closeMenu();
  });

  document.addEventListener('click', (e) => {
    if (!navMenu.contains(e.target) && e.target !== toggleBtn && !overlay.contains(e.target)) {
      closeMenu();
    }
  });

  navMenu.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      closeMenu();
    });
  });
}

/* --- Scroll Reveal Animation --- */
function initScrollReveal() {
  const revealElements = document.querySelectorAll('.reveal');
  if (revealElements.length === 0) return;

  const revealOnScroll = () => {
    const triggerBottom = window.innerHeight * 0.85;
    
    revealElements.forEach(el => {
      const elTop = el.getBoundingClientRect().top;
      if (elTop < triggerBottom) {
        el.classList.add('active');
      }
    });
  };

  window.addEventListener('scroll', revealOnScroll);
  revealOnScroll(); // Trigger initial
}

/* --- Statistics Counter Animation --- */
function initStatsCounter() {
  const statsSection = document.querySelector('.stats-section');
  const statNumbers = document.querySelectorAll('.stat-number');
  if (!statsSection || statNumbers.length === 0) return;
  
  let animated = false;
  
  const animateCounter = () => {
    statNumbers.forEach(stat => {
      const target = parseInt(stat.getAttribute('data-target'), 10);
      const suffix = stat.getAttribute('data-suffix') || '';
      let current = 0;
      const duration = 2000; // 2 seconds
      const increment = target / (duration / 16); // ~60fps
      
      const updateNumber = () => {
        current += increment;
        if (current >= target) {
          stat.textContent = target.toLocaleString() + suffix;
        } else {
          stat.textContent = Math.floor(current).toLocaleString() + suffix;
          requestAnimationFrame(updateNumber);
        }
      };
      
      requestAnimationFrame(updateNumber);
    });
  };
  
  const checkIntersection = () => {
    const sectionTop = statsSection.getBoundingClientRect().top;
    const triggerBottom = window.innerHeight * 0.9;
    
    if (sectionTop < triggerBottom && !animated) {
      animateCounter();
      animated = true;
      window.removeEventListener('scroll', checkIntersection);
    }
  };
  
  window.addEventListener('scroll', checkIntersection);
  checkIntersection();
}

/* --- FAQ Accordion --- */
function initAccordions() {
  const faqHeaders = document.querySelectorAll('.faq-header');
  faqHeaders.forEach(header => {
    header.addEventListener('click', () => {
      const faqItem = header.parentElement;
      const faqContent = faqItem.querySelector('.faq-content');
      
      // Close other items
      document.querySelectorAll('.faq-item').forEach(item => {
        if (item !== faqItem && item.classList.contains('active')) {
          item.classList.remove('active');
          item.querySelector('.faq-content').style.maxHeight = '0px';
        }
      });
      
      // Toggle current item
      faqItem.classList.toggle('active');
      if (faqItem.classList.contains('active')) {
        faqContent.style.maxHeight = faqContent.scrollHeight + 'px';
      } else {
        faqContent.style.maxHeight = '0px';
      }
    });
  });
}

/* --- Tab Swapping (Product Details) --- */
function initTabs() {
  const tabBtns = document.querySelectorAll('.tab-btn');
  const tabPanes = document.querySelectorAll('.tab-pane');
  
  if (tabBtns.length === 0) return;
  
  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const target = btn.getAttribute('data-tab');
      
      tabBtns.forEach(b => b.classList.remove('active'));
      tabPanes.forEach(p => p.classList.remove('active'));
      
      btn.classList.add('active');
      const activePane = document.getElementById(target);
      if (activePane) activePane.classList.add('active');
    });
  });
}

/* --- Gallery Thumbnail Switcher --- */
function initGallerySwitcher() {
  const thumbnails = document.querySelectorAll('.thumbnail-item');
  const mainImageWrapper = document.querySelector('.main-image-wrapper');
  const mainImage = mainImageWrapper?.querySelector('img');
  
  if (thumbnails.length === 0 || !mainImage || !mainImageWrapper) return;
  
  const resetMainImage = (src, title = '') => {
    mainImage.style.opacity = '0';
    setTimeout(() => {
      mainImage.setAttribute('src', src);
      mainImage.alt = title || mainImage.alt;
      mainImage.style.opacity = '1';
    }, 180);
  };
  
  thumbnails.forEach(thumb => {
    thumb.addEventListener('click', () => {
      thumbnails.forEach(t => t.classList.remove('active'));
      thumb.classList.add('active');
      resetMainImage(thumb.getAttribute('data-image-src') || '', thumb.getAttribute('data-title') || '');
    });
  });

  if (mainImageWrapper) {
    mainImageWrapper.addEventListener('click', () => {
      const container = mainImageWrapper.closest('.gallery-container');
      if (!container) return;
      const imageData = container.getAttribute('data-images');
      const productName = container.getAttribute('data-product-name') || 'Product Gallery';
      if (!imageData) return;
      const images = JSON.parse(imageData);
      const activeIndex = images.findIndex(item => item.src === mainImage.getAttribute('src'));
      openProductLightbox(images, activeIndex >= 0 ? activeIndex : 0, productName);
    });

    mainImageWrapper.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        mainImageWrapper.click();
      }
    });
  }
}

function initProductLightbox() {
  const existingLightbox = document.querySelector('.image-lightbox');
  if (existingLightbox) return;

  const lightbox = document.createElement('div');
  lightbox.className = 'image-lightbox';
  lightbox.innerHTML = `
    <div class="lightbox-content">
      <button class="lightbox-close" type="button" aria-label="إغلاق"><i class="fa-solid fa-xmark"></i></button>
      <button class="lightbox-nav prev" type="button" aria-label="الصورة السابقة"><i class="fa-solid fa-chevron-right"></i></button>
      <button class="lightbox-nav next" type="button" aria-label="الصورة التالية"><i class="fa-solid fa-chevron-left"></i></button>
      <div class="lightbox-image-wrapper">
        <img src="" alt="">
      </div>
      <div class="lightbox-meta">
        <div class="lightbox-title"></div>
        <div class="lightbox-counter"></div>
      </div>
    </div>
  `;

  document.body.appendChild(lightbox);

  const imgEl = lightbox.querySelector('img');
  const titleEl = lightbox.querySelector('.lightbox-title');
  const counterEl = lightbox.querySelector('.lightbox-counter');
  const closeBtn = lightbox.querySelector('.lightbox-close');
  const prevBtn = lightbox.querySelector('.lightbox-nav.prev');
  const nextBtn = lightbox.querySelector('.lightbox-nav.next');

  let lightboxImages = [];
  let currentIndex = 0;
  let activeProductName = '';

  const renderLightbox = () => {
    const item = lightboxImages[currentIndex];
    if (!item) return;
    imgEl.setAttribute('src', item.src);
    imgEl.setAttribute('alt', item.title || activeProductName);
    titleEl.textContent = item.title ? `${activeProductName} — ${item.title}` : activeProductName;
    counterEl.textContent = `${currentIndex + 1} / ${lightboxImages.length}`;
  };

  const openLightbox = (images, index, productName) => {
    lightboxImages = images;
    currentIndex = index;
    activeProductName = productName;
    renderLightbox();
    lightbox.classList.add('active');
    document.body.style.overflow = 'hidden';
  };

  const closeLightbox = () => {
    lightbox.classList.remove('active');
    document.body.style.overflow = '';
  };

  closeBtn.addEventListener('click', closeLightbox);
  lightbox.addEventListener('click', (event) => {
    if (event.target === lightbox) closeLightbox();
  });

  prevBtn.addEventListener('click', () => {
    currentIndex = (currentIndex - 1 + lightboxImages.length) % lightboxImages.length;
    renderLightbox();
  });

  nextBtn.addEventListener('click', () => {
    currentIndex = (currentIndex + 1) % lightboxImages.length;
    renderLightbox();
  });

  document.addEventListener('keydown', (event) => {
    if (!lightbox.classList.contains('active')) return;
    if (event.key === 'Escape') closeLightbox();
    if (event.key === 'ArrowRight') nextBtn.click();
    if (event.key === 'ArrowLeft') prevBtn.click();
  });

  window.openProductLightbox = openLightbox;
}

function openProductLightbox(images, index, productName) {
  if (typeof window.openProductLightbox === 'function') {
    window.openProductLightbox(images, index, productName);
  }
}

/* --- Homepage Product Filtering --- */
function initProductFilter() {
  const filterBtns = document.querySelectorAll('.filter-btn');
  const productCards = document.querySelectorAll('.product-grid .product-card-wrapper');
  
  if (filterBtns.length === 0 || productCards.length === 0) return;
  
  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      
      const filter = btn.getAttribute('data-filter');
      
      productCards.forEach(card => {
        const category = card.getAttribute('data-category');
        if (filter === 'all' || category === filter) {
          card.style.display = 'block';
          // Force reflow and add entry animation
          setTimeout(() => {
            card.style.opacity = '1';
            card.style.transform = 'scale(1)';
          }, 50);
        } else {
          card.style.opacity = '0';
          card.style.transform = 'scale(0.9)';
          setTimeout(() => {
            card.style.display = 'none';
          }, 300);
        }
      });
    });
  });
}

/* --- Product Quick View Modal --- */
const productData = {
  algaverm: {
    title: 'ألجافيرم ® Algaverm',
    subtitle: 'مستخلص الفيرميكومبوست والطحالب البحرية',
    image: './s/files/1/0960/2298/6825/files/Algaverm2.png',
    desc: 'ألجافيرم ® هو منشط ومحفز حيوي استثنائي، يجمع بين قوة المغذيات العضوية للفيرميكومبوست المستخلص مائياً وفوائد الطحالب البحرية الطبيعية. صمم خصيصاً لمساعدة النباتات على مقاومة الإجهاد الجوي (الجفاف، الصقيع، الملوحة)، وتنشيط نمو الجذور وزيادة جودة وحجم المحصول بشكل طبيعي وآمن 100%.',
    specs: [
      { label: 'المكونات', value: 'مستخلص الفيرميكومبوست + طحالب بحرية طبيعية' },
      { label: 'الاستخدام الأساسي', value: 'محفز نمو ومقاوم للإجهاد البيئي' },
      { label: 'الرقم الهيدروجيني (pH)', value: '7.2 - 7.8' },
      { label: 'الحجم المتوفر', value: '1 لتر، 5 لتر، 20 لتر' }
    ],
    link: 'product-algaverm.html'
  },
  vermior: {
    title: 'فيرميور ® Vermior',
    subtitle: 'مستخلص الفيرميكومبوست العضوي النقي',
    image: './s/files/1/0960/2298/6825/files/Vermior2.png',
    desc: 'فيرميور ® هو سماد ومحسن تربة حيوي سائل، مستخلص بالكامل من أجود أنواع الفيرميكومبوست (سماد ديدان الأرض). يحتوي على نسبة عالية جداً من الأحماض الهيوميكية والفولفية والكائنات الدقيقة النافعة التي تعمل على تهيئة التربة، تيسير امتصاص العناصر الغذائية، وتقوية مناعة النبات الطبيعية ضد الأمراض.',
    specs: [
      { label: 'المكونات', value: 'مستخلص فيرميكومبوست عضوي نقي 100%' },
      { label: 'الاستخدام الأساسي', value: 'مغذي عام ومحسن لبنية التربة' },
      { label: 'الرقم الهيدروجيني (pH)', value: '7.0 - 7.5' },
      { label: 'الحجم المتوفر', value: '1 لتر، 5 لتر، 20 لتر' }
    ],
    link: 'product-vermior.html'
  }
};

function initQuickView() {
  const quickViewBtns = document.querySelectorAll('.quick-view-trigger');
  const modal = document.querySelector('.modal');
  const closeBtn = document.querySelector('.modal-close');
  
  if (!modal || quickViewBtns.length === 0) return;
  
  const modalTitle = modal.querySelector('.modal-title');
  const modalSubtitle = modal.querySelector('.modal-subtitle');
  const modalImage = modal.querySelector('.modal-image');
  const modalDesc = modal.querySelector('.modal-desc');
  const modalSpecsList = modal.querySelector('.modal-specs-list');
  const modalLink = modal.querySelector('.modal-action-btn');
  
  quickViewBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const productId = btn.getAttribute('data-product-id');
      const data = productData[productId];
      
      if (!data) return;
      
      // Populate modal data
      if (modalTitle) modalTitle.textContent = data.title;
      if (modalSubtitle) modalSubtitle.textContent = data.subtitle;
      if (modalImage) modalImage.setAttribute('src', data.image);
      if (modalDesc) modalDesc.textContent = data.desc;
      if (modalLink) modalLink.setAttribute('href', data.link);
      
      // Populate specs
      if (modalSpecsList) {
        modalSpecsList.innerHTML = '';
        data.specs.forEach(spec => {
          const specEl = document.createElement('div');
          specEl.className = 'product-spec-item';
          specEl.innerHTML = `<span class="product-spec-label">${spec.label}:</span> <span>${spec.value}</span>`;
          modalSpecsList.appendChild(specEl);
        });
      }
      
      // Open modal
      modal.classList.add('active');
      document.body.style.overflow = 'hidden';
    });
  });
  
  // Close triggers
  if (closeBtn) {
    closeBtn.addEventListener('click', () => {
      modal.classList.remove('active');
      document.body.style.overflow = '';
    });
  }
  
  modal.addEventListener('click', (e) => {
    if (e.target === modal) {
      modal.classList.remove('active');
      document.body.style.overflow = '';
    }
  });
}
