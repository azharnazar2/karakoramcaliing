// Karakoram Calling Frontend Logic

document.addEventListener('DOMContentLoaded', () => {
  
  // --- DOM Elements ---
  const header = document.querySelector('.main-header');
  const mobileToggle = document.getElementById('mobileToggle');
  const mobileMenu = document.getElementById('mobileMenu');
  const closeMenu = document.getElementById('closeMenu');
  const mobileLinks = document.querySelectorAll('.mobile-link');
  
  const searchForm = document.getElementById('searchForm');
  const leadForm = document.getElementById('leadForm');
  const toastContainer = document.getElementById('toastContainer');
  
  const interestedTripSelect = document.getElementById('interestedTrip');
  const preferredMonthSelect = document.getElementById('preferredMonth');
  const groupSizeSelect = document.getElementById('groupSize');
  
  const packagesGrid = document.getElementById('packagesGrid');
  const packageTabs = document.getElementById('packageTabs');

  // --- Hero Slideshow Banner (30-second duration per slide) ---
  const heroSlides = document.querySelectorAll('#heroSlideshow .hero-slide');
  const heroDots = document.querySelectorAll('#heroDots .hero-dot');
  if (heroSlides.length > 1) {
    let currentSlide = 0;
    let slideTimer = null;

    function goToSlide(index) {
      heroSlides[currentSlide].classList.remove('active');
      if (heroDots[currentSlide]) heroDots[currentSlide].classList.remove('active');
      currentSlide = (index + heroSlides.length) % heroSlides.length;
      heroSlides[currentSlide].classList.add('active');
      if (heroDots[currentSlide]) heroDots[currentSlide].classList.add('active');
    }

    function startSlideTimer() {
      if (slideTimer) clearInterval(slideTimer);
      slideTimer = setInterval(() => goToSlide(currentSlide + 1), 30000);
    }

    heroDots.forEach(dot => {
      dot.addEventListener('click', () => {
        const idx = parseInt(dot.getAttribute('data-slide'), 10);
        if (!isNaN(idx)) {
          goToSlide(idx);
          startSlideTimer();
        }
      });
    });

    startSlideTimer();
  }

  // --- Language Translation Switcher ---
  const langSwitcher = document.getElementById('langSwitcher');
  const langTrigger = document.getElementById('langTrigger');
  const langOptions = document.querySelectorAll('.lang-option');
  const currentLangCodeEl = document.getElementById('currentLangCode');

  const LANG_LABELS = {
    'en': 'EN',
    'zh-CN': 'ZH',
    'id': 'ID',
    'es': 'ES',
    'pt': 'PT',
    'ja': 'JA'
  };

  function setActiveLangUI(lang) {
    if (currentLangCodeEl) currentLangCodeEl.textContent = LANG_LABELS[lang] || 'EN';
    langOptions.forEach(opt => {
      opt.classList.toggle('active', opt.getAttribute('data-lang') === lang);
    });
  }

  function applyGoogleTranslation(lang) {
    try { localStorage.setItem('kc_preferred_lang', lang); } catch (e) {}

    if (lang === 'en') {
      // Clear googtrans cookie and reload cleanly back to original English
      document.cookie = 'googtrans=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
      document.cookie = `googtrans=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/; domain=${window.location.hostname};`;
      if (document.documentElement.classList.contains('translated-ltr') ||
          document.documentElement.classList.contains('translated-rtl') ||
          document.querySelector('.goog-te-combo')) {
        window.location.reload();
      }
      return;
    }

    // Persist choice via googtrans cookie
    document.cookie = `googtrans=/en/${lang}; path=/`;

    const selectEl = document.querySelector('.goog-te-combo');
    if (selectEl) {
      selectEl.value = lang;
      selectEl.dispatchEvent(new Event('change'));
    } else {
      // Load Google Translate widget if not yet initialized
      loadGoogleTranslateScript(lang);
    }
  }

  function loadGoogleTranslateScript(pendingLang) {
    if (window.googleTranslateElementInit) return;
    window.googleTranslateElementInit = function () {
      if (window.google && window.google.translate) {
        new window.google.translate.TranslateElement({
          pageLanguage: 'en',
          includedLanguages: 'en,zh-CN,id,es,pt,ja',
          autoDisplay: false
        }, 'google_translate_element');

        if (pendingLang && pendingLang !== 'en') {
          setTimeout(() => {
            const combo = document.querySelector('.goog-te-combo');
            if (combo) {
              combo.value = pendingLang;
              combo.dispatchEvent(new Event('change'));
            }
          }, 500);
        }
      }
    };
    const gtScript = document.createElement('script');
    gtScript.src = 'https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit';
    gtScript.async = true;
    document.body.appendChild(gtScript);
  }

  if (langSwitcher && langTrigger) {
    // Restore saved language if any
    let savedLang = 'en';
    try { savedLang = localStorage.getItem('kc_preferred_lang') || 'en'; } catch (e) {}
    if (savedLang && savedLang !== 'en') {
      setActiveLangUI(savedLang);
      loadGoogleTranslateScript(savedLang);
    }

    langTrigger.addEventListener('click', (e) => {
      e.stopPropagation();
      const isOpen = langSwitcher.classList.toggle('open');
      langTrigger.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    });

    document.addEventListener('click', (e) => {
      if (!langSwitcher.contains(e.target)) {
        langSwitcher.classList.remove('open');
        langTrigger.setAttribute('aria-expanded', 'false');
      }
    });

    langOptions.forEach(opt => {
      opt.addEventListener('click', () => {
        const lang = opt.getAttribute('data-lang') || 'en';
        setActiveLangUI(lang);
        langSwitcher.classList.remove('open');
        langTrigger.setAttribute('aria-expanded', 'false');
        applyGoogleTranslation(lang);
      });
    });
  }

  // --- Package Detail Page Tabs ---
  const detailTabBtns = document.querySelectorAll('.detail-tab-btn');
  const detailTabPanels = document.querySelectorAll('.detail-tab-panel');
  if (detailTabBtns.length && detailTabPanels.length) {
    detailTabBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const target = btn.getAttribute('data-tab');
        detailTabBtns.forEach(b => b.classList.remove('active'));
        detailTabPanels.forEach(p => p.classList.remove('active'));
        btn.classList.add('active');
        const activePanel = document.getElementById(target);
        if (activePanel) activePanel.classList.add('active');
      });
    });
  }

  // --- Sticky Header Scroll Effect ---
  window.addEventListener('scroll', () => {
    if (window.scrollY > 40) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  });

  // --- Mobile Menu Toggle ---
  function openMobileMenu() {
    mobileMenu.classList.add('active');
    document.body.style.overflow = 'hidden';
  }

  function closeMobileMenu() {
    mobileMenu.classList.remove('active');
    document.body.style.overflow = '';
  }

  if (mobileToggle) mobileToggle.addEventListener('click', openMobileMenu);
  if (closeMenu) closeMenu.addEventListener('click', closeMobileMenu);
  
  mobileLinks.forEach(link => {
    link.addEventListener('click', closeMobileMenu);
  });

  // --- Mobile Drawer Collapsible Accordions ---
  const mobileDropdownToggles = document.querySelectorAll('.mobile-dropdown-toggle');
  mobileDropdownToggles.forEach(toggle => {
    toggle.addEventListener('click', (e) => {
      e.preventDefault();
      const parent = toggle.parentElement;
      parent.classList.toggle('active');
    });
  });

  // --- Toast Notification Handler ---
  function showToast(message, type = 'default') {
    if (!toastContainer) return;
    const toast = document.createElement('div');
    toast.className = `toast ${type === 'success' ? 'toast-success' : ''}`;
    
    const icon = type === 'success' 
      ? `<svg class="icon-md text-green" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/></svg>`
      : `<svg class="icon-md" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>`;

    toast.innerHTML = `
      ${icon}
      <span>${message}</span>
    `;

    toastContainer.appendChild(toast);

    setTimeout(() => {
      toast.style.animation = 'slideIn 0.3s ease reverse forwards';
      setTimeout(() => {
        toast.remove();
      }, 300);
    }, 5000);
  }

  // --- Helper: Smooth Scroll to Form & Pre-fill ---
  function scrollToInquiryForm(trip = null, month = null, size = null) {
    const formSection = document.getElementById('inquiry');
    
    // If not on homepage (where form doesn't exist), redirect to homepage with query parameters
    if (!formSection) {
      let queryUrl = `/?trip=${encodeURIComponent(trip || '')}`;
      if (month) queryUrl += `&month=${encodeURIComponent(month)}`;
      if (size) queryUrl += `&size=${encodeURIComponent(size)}`;
      queryUrl += '#inquiry';
      window.location.href = queryUrl;
      return;
    }

    // Apply pre-fills if elements exist
    if (trip && interestedTripSelect) {
      const options = interestedTripSelect.options;
      for (let i = 0; i < options.length; i++) {
        if (options[i].value.toLowerCase().includes(trip.toLowerCase()) || 
            trip.toLowerCase().includes(options[i].value.toLowerCase())) {
          interestedTripSelect.selectedIndex = i;
          break;
        }
      }
    }

    if (month && preferredMonthSelect) {
      const monthOptions = preferredMonthSelect.options;
      for (let i = 0; i < monthOptions.length; i++) {
        if (monthOptions[i].value.toLowerCase() === month.toLowerCase()) {
          preferredMonthSelect.selectedIndex = i;
          break;
        }
      }
    }

    if (size && groupSizeSelect) {
      const sizeOptions = groupSizeSelect.options;
      for (let i = 0; i < sizeOptions.length; i++) {
        if (sizeOptions[i].value.toLowerCase().includes(size.toLowerCase()) ||
            size.toLowerCase().includes(sizeOptions[i].value.toLowerCase())) {
          groupSizeSelect.selectedIndex = i;
          break;
        }
      }
    }

    // Smooth scroll to the form section
    formSection.scrollIntoView({ behavior: 'smooth', block: 'start' });

    // Highlight form wrapper
    const wrapper = document.querySelector('.form-wrapper');
    if (wrapper) {
      wrapper.style.borderColor = 'var(--color-summit-orange)';
      wrapper.style.boxShadow = '0 0 30px rgba(234, 88, 12, 0.15)';
      setTimeout(() => {
        wrapper.style.borderColor = '';
        wrapper.style.boxShadow = '';
      }, 2000);
    }
  }

  // --- Dynamic Package Rendering ---
  function renderPackages(categoryFilter = 'All') {
    if (!packagesGrid) return;
    packagesGrid.innerHTML = '';

    const packages = window.KARAKORAM_PACKAGES || [];
    const filtered = categoryFilter === 'All' 
      ? packages 
      : packages.filter(p => p.category === categoryFilter);

    if (filtered.length === 0) {
      packagesGrid.innerHTML = '<p class="text-center w-full">No treks found in this category.</p>';
      return;
    }

    filtered.forEach(pkg => {
      const card = document.createElement('article');
      card.className = 'expedition-card';
      
      const tagsHtml = (pkg.tags || []).map(tag => `<span class="card-tag">${tag}</span>`).join('');
      
      card.innerHTML = `
        <div class="card-img-wrapper">
          <img src="${pkg.image}" alt="${pkg.name}" onerror="this.onerror=null; this.src='${pkg.fallbackImage}';" loading="lazy">
          <div class="card-tags-overlay">
            ${tagsHtml}
          </div>
        </div>
        <div class="card-content">
          <div class="card-meta">
            <span class="card-region">
              <svg class="icon-xs" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
              ${pkg.category}
            </span>
          </div>
          <h3 class="card-title">${pkg.name}</h3>
          <p class="section-subtitle card-intro-text">${pkg.shortIntro}</p>
          <div class="card-specs">
            <div class="spec-item">
              <span class="spec-label">Duration</span>
              <span class="spec-value">${pkg.duration}</span>
            </div>
            <div class="spec-item">
              <span class="spec-label">Best Season</span>
              <span class="spec-value">${pkg.season}</span>
            </div>
          </div>
          <div class="package-card-price">
            <span>${pkg.priceLabel || 'Price on Request'}</span>${pkg.wtCode ? ` • <small>${pkg.wtCode}</small>` : ''}
          </div>
          <div class="card-actions">
            <a href="${pkg.url}" class="btn btn-outline">View Details</a>
            <a href="#inquiry" class="btn btn-primary card-cta-inquiry-dynamic" data-trip="${pkg.name}">Send Inquiry</a>
          </div>
        </div>
      `;
      packagesGrid.appendChild(card);
    });

    // Re-attach listeners for dynamically created cards
    document.querySelectorAll('.card-cta-inquiry-dynamic').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        const trip = btn.getAttribute('data-trip');
        scrollToInquiryForm(trip);
      });
    });
  }

  // --- Initialize Filtering Tabs ---
  if (packageTabs) {
    const tabs = packageTabs.querySelectorAll('.package-tab');
    tabs.forEach(tab => {
      tab.addEventListener('click', () => {
        tabs.forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        const category = tab.getAttribute('data-category');
        renderPackages(category);
      });
    });
  }

  // Initialize Homepage Grid
  renderPackages('All');

  // --- Read URL Parameters for Prefill on Load ---
  const urlParams = new URLSearchParams(window.location.search);
  const tripParam = urlParams.get('trip');
  const monthParam = urlParams.get('month');
  const sizeParam = urlParams.get('size');

  if (tripParam || window.location.hash === '#inquiry') {
    // Wait slightly to ensure page loads and scroll position calculates correctly
    setTimeout(() => {
      scrollToInquiryForm(tripParam, monthParam, sizeParam);
      if (tripParam) {
        showToast(`Prefilled inquiry details for: ${tripParam}`, 'success');
      }
    }, 400);
  }

  // --- Search Bar Form Handling ---
  if (searchForm) {
    searchForm.addEventListener('submit', (e) => {
      e.preventDefault();
      
      const tripType = document.getElementById('searchTripType').value;
      const destination = document.getElementById('searchDestination').value;
      const travelMonth = document.getElementById('searchMonth').value;
      const groupSize = document.getElementById('searchGroupSize').value;

      // Match destination to packages
      let matchedTrip = "Custom Expedition";
      if (destination === 'Skardu') matchedTrip = 'K2 Basecamp and Gondogoro La';
      if (destination === 'Fairy Meadows') matchedTrip = 'Nanga Parbat Diamer Face to Fairy Meadows Trek';
      if (destination === 'Nanga Parbat') matchedTrip = 'Around Nanga Parbat Trek';
      if (destination === 'Karakoram') matchedTrip = 'Karakoram Expedition';
      if (destination === 'Hunza') matchedTrip = 'Rakaposhi and Diran Base Camp Trek (Hunza)';
      
      scrollToInquiryForm(matchedTrip, travelMonth, groupSize);
      showToast(`Filters applied: ${destination} (${tripType})`, 'success');
    });
  }

  // --- Card Action Links & CTAs (Non-dynamic static buttons if any) ---
  document.querySelectorAll('.card-cta-inquiry').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const trip = btn.getAttribute('data-trip');
      scrollToInquiryForm(trip);
    });
  });

  // Custom Trip CTA Block Button
  const customTripBtn = document.getElementById('customTripBtn');
  if (customTripBtn) {
    customTripBtn.addEventListener('click', (e) => {
      e.preventDefault();
      scrollToInquiryForm('Custom Expedition');
    });
  }

  // Mobile Menu Send Inquiry Quick Action
  const mobileSendInquiry = document.getElementById('mobileSendInquiry');
  if (mobileSendInquiry) {
    mobileSendInquiry.addEventListener('click', (e) => {
      e.preventDefault();
      closeMobileMenu();
      scrollToInquiryForm();
    });
  }

  // Plan My Expedition Nav Button
  const planExpNavBtn = document.querySelector('.btn-nav');
  if (planExpNavBtn) {
    planExpNavBtn.addEventListener('click', (e) => {
      e.preventDefault();
      scrollToInquiryForm();
    });
  }

  // --- WhatsApp Custom Event Redirects ---
  
  // Custom WhatsApp Quick Talk buttons
  document.querySelectorAll('.btn-whatsapp-talk').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const tripName = btn.getAttribute('data-trip') || 'your treks';
      const waText = encodeURIComponent(`Hi Karakoram Calling! I want to talk to a mountain expert about the ${tripName}. Please share availability and options.`);
      window.open(`https://wa.me/923555294966?text=${waText}`, '_blank');
    });
  });

  // Custom WhatsApp Group Discount buttons
  document.querySelectorAll('.btn-whatsapp-group-discount').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const tripName = btn.getAttribute('data-trip') || 'the trek';
      const waText = encodeURIComponent(`Hello Karakoram Calling, I want to ask for group discount for ${tripName}. We are __ people and planning for __ month. Please send the best group quote.`);
      window.open(`https://wa.me/923555294966?text=${waText}`, '_blank');
    });
  });

  // --- Lead Inquiry Form Submission ---
  if (leadForm) {
    leadForm.addEventListener('submit', (e) => {
      e.preventDefault();

      const fullName = document.getElementById('fullName').value.trim();
      const whatsapp = document.getElementById('whatsappNumber').value.trim();
      const email = document.getElementById('emailAddress').value.trim();
      const trip = interestedTripSelect.value;
      const month = preferredMonthSelect.value;
      const size = groupSizeSelect.value;
      const msg = document.getElementById('message').value.trim();

      if (!fullName || !whatsapp || !email || !trip || !month || !size || !msg) {
        showToast('Please fill out all required field inputs.', 'error');
        return;
      }

      const submitBtn = leadForm.querySelector('.btn-submit');
      const originalText = submitBtn.textContent;
      submitBtn.textContent = 'Sending Inquiry...';
      submitBtn.disabled = true;

      const recipientEmail = 'karakoramcallingtreks@gmail.com';
      const subjectText = `New 2027 Inquiry: ${trip} — ${fullName}`;
      const bodyText = `Name: ${fullName}\nWhatsApp: ${whatsapp}\nEmail: ${email}\nTrip: ${trip}\nPreferred Month: ${month}\nGroup Size: ${size}\nMessage: ${msg}`;

      fetch(`https://formsubmit.co/ajax/${recipientEmail}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify({
          _subject: subjectText,
          _replyto: email,
          _template: 'table',
          name: fullName,
          whatsapp: whatsapp,
          email: email,
          trip: trip,
          preferred_month: month,
          group_size: size,
          message: msg
        })
      })
      .then((res) => {
        if (!res.ok) throw new Error('FormSubmit request failed');
        return res.json();
      })
      .then(() => {
        showToast('Thanks — your inquiry has been sent to our Gmail team! Opening WhatsApp...', 'success');
        leadForm.reset();
        setTimeout(() => {
          const waText = encodeURIComponent(`Hi Karakoram Calling! I just submitted an inquiry.\n${bodyText}`);
          window.open(`https://wa.me/923555294966?text=${waText}`, '_blank');
        }, 1000);
      })
      .catch(() => {
        showToast('Opening your email & WhatsApp to send the inquiry directly.', 'success');
        window.location.href = `mailto:${recipientEmail}?subject=${encodeURIComponent(subjectText)}&body=${encodeURIComponent(bodyText)}`;
        setTimeout(() => {
          const waText = encodeURIComponent(`Hi Karakoram Calling! I just submitted an inquiry.\n${bodyText}`);
          window.open(`https://wa.me/923555294966?text=${waText}`, '_blank');
        }, 800);
      })
      .finally(() => {
        submitBtn.textContent = originalText;
        submitBtn.disabled = false;
      });

    });
  }

  // --- Lightweight Scroll-Reveal Fade-Up ---
  const initScrollReveal = () => {
    const targets = document.querySelectorAll('.expedition-card, .package-gallery-item, .package-intelligence-card, .brief-card, .team-hero-card');
    if (!targets.length || !('IntersectionObserver' in window)) return;

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-revealed');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.06, rootMargin: '0px 0px -24px 0px' });

    targets.forEach((el) => {
      if (!el.classList.contains('is-revealed')) {
        el.classList.add('reveal-fade');
        observer.observe(el);
      }
    });
  };
  initScrollReveal();

  const gridEl = document.getElementById('expeditionsGrid');
  if (gridEl && 'MutationObserver' in window) {
    new MutationObserver(() => initScrollReveal()).observe(gridEl, { childList: true });
  }

  // --- Lightweight Gallery Lightbox Popup ---
  const galleryItems = Array.from(document.querySelectorAll('.package-gallery-item img'));
  if (galleryItems.length) {
    const lb = document.createElement('div');
    lb.className = 'kc-lightbox';
    lb.setAttribute('role', 'dialog');
    lb.setAttribute('aria-modal', 'true');
    lb.innerHTML = `
      <button type="button" class="kc-lightbox__close" aria-label="Close">×</button>
      <button type="button" class="kc-lightbox__nav kc-lightbox__prev" aria-label="Previous">‹</button>
      <img class="kc-lightbox__img" src="" alt="">
      <button type="button" class="kc-lightbox__nav kc-lightbox__next" aria-label="Next">›</button>
      <div class="kc-lightbox__caption"></div>
    `;
    document.body.appendChild(lb);

    const lbImg = lb.querySelector('.kc-lightbox__img');
    const lbCap = lb.querySelector('.kc-lightbox__caption');
    let currentIdx = 0;

    const showSlide = (idx) => {
      currentIdx = (idx + galleryItems.length) % galleryItems.length;
      const target = galleryItems[currentIdx];
      lbImg.src = target.src;
      lbImg.alt = target.alt;
      lbCap.textContent = `${currentIdx + 1} / ${galleryItems.length} — ${target.alt}`;
    };

    const closeLb = () => lb.classList.remove('is-open');

    galleryItems.forEach((img, i) => {
      img.parentElement.setAttribute('tabindex', '0');
      img.parentElement.addEventListener('click', () => {
        showSlide(i);
        lb.classList.add('is-open');
      });
      img.parentElement.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          showSlide(i);
          lb.classList.add('is-open');
        }
      });
    });

    lb.querySelector('.kc-lightbox__close').addEventListener('click', closeLb);
    lb.querySelector('.kc-lightbox__prev').addEventListener('click', (e) => { e.stopPropagation(); showSlide(currentIdx - 1); });
    lb.querySelector('.kc-lightbox__next').addEventListener('click', (e) => { e.stopPropagation(); showSlide(currentIdx + 1); });
    lb.addEventListener('click', (e) => { if (e.target === lb) closeLb(); });
    document.addEventListener('keydown', (e) => {
      if (!lb.classList.contains('is-open')) return;
      if (e.key === 'Escape') closeLb();
      if (e.key === 'ArrowLeft') showSlide(currentIdx - 1);
      if (e.key === 'ArrowRight') showSlide(currentIdx + 1);
    });
  }

  // --- 10-Second Follow & Newsletter Reminder Popup ---
  const PROMO_STORAGE_KEY = 'kc_promo_seen_2027';
  if (!localStorage.getItem(PROMO_STORAGE_KEY)) {
    const promo = document.createElement('div');
    promo.className = 'kc-promo-popup';
    promo.setAttribute('role', 'dialog');
    promo.setAttribute('aria-modal', 'true');
    promo.setAttribute('aria-label', 'Follow Karakoram Calling & Subscribe for 2027 Offers');
    promo.innerHTML = `
      <div class="kc-promo-card">
        <button type="button" class="kc-promo-close" aria-label="Close">×</button>
        <span class="kc-promo-kicker">2027 Seasonal Offers</span>
        <h3 class="kc-promo-title">Stay Connected with Karakoram Calling</h3>
        <p class="kc-promo-desc">Follow our mountain dispatches on Instagram &amp; Facebook, or subscribe for 2027 early-bird discounts and fixed departure alerts.</p>
        <div class="kc-promo-social">
          <a href="https://www.instagram.com/karakoramcallingtreks/" target="_blank" rel="noopener" class="kc-social-btn kc-social-btn--ig">Follow on Instagram</a>
          <a href="https://www.facebook.com/profile.php?id=100089057434149&mibextid=ZbWKwL" target="_blank" rel="noopener" class="kc-social-btn kc-social-btn--fb">Like on Facebook</a>
        </div>
        <div class="kc-promo-divider">Or Get Offers by Email</div>
        <form class="kc-promo-form" id="kcPromoForm">
          <input type="email" id="kcPromoEmail" required placeholder="Enter your email address">
          <button type="submit" class="btn btn-primary">Subscribe</button>
        </form>
      </div>
    `;
    document.body.appendChild(promo);

    const dismissPromo = () => {
      promo.classList.remove('is-open');
      localStorage.setItem(PROMO_STORAGE_KEY, '1');
    };

    setTimeout(() => {
      promo.classList.add('is-open');
    }, 10000);

    promo.querySelector('.kc-promo-close').addEventListener('click', dismissPromo);
    promo.addEventListener('click', (e) => { if (e.target === promo) dismissPromo(); });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && promo.classList.contains('is-open')) dismissPromo();
    });

    const promoForm = promo.querySelector('#kcPromoForm');
    promoForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const subEmail = promo.querySelector('#kcPromoEmail').value.trim();
      if (!subEmail) return;

      const subBtn = promoForm.querySelector('button[type="submit"]');
      subBtn.textContent = 'Subscribing...';
      subBtn.disabled = true;

      fetch('https://formsubmit.co/ajax/karakoramcallingtreks@gmail.com', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify({
          _subject: 'new subscriber came',
          _replyto: subEmail,
          _template: 'table',
          subscriber_email: subEmail,
          source: '10-Second Newsletter & Seasonal Offers Popup'
        })
      })
      .then((res) => {
        if (!res.ok) throw new Error('Subscribe failed');
        return res.json();
      })
      .then(() => {
        showToast('Subscribed! Watch your inbox for 2027 seasonal offers.', 'success');
        dismissPromo();
      })
      .catch(() => {
        window.location.href = `mailto:karakoramcallingtreks@gmail.com?subject=${encodeURIComponent('new subscriber came')}&body=${encodeURIComponent(`New subscriber email: ${subEmail}`)}`;
        dismissPromo();
      });
    });
  }

  // --- 2027 Expedition & Guest Highlights Rotating Slideshow ---
  const highlightsGrid = document.getElementById('highlights2027Grid');
  if (highlightsGrid) {
    const HIGHLIGHTS_2027_SLIDES = [
      '/images/update%20photos/WhatsApp%20Image%202026-12-31%20at%204.11.35%20PM.jpeg',
      '/images/update%20photos/WhatsApp%20Image%202026-12-31%20at%204.11.35%20PM%20(1).jpeg',
      '/images/update%20photos/WhatsApp%20Image%202026-12-31%20at%204.11.36%20PM.jpeg',
      '/images/update%20photos/WhatsApp%20Image%202026-12-31%20at%204.11.38%20PM.jpeg',
      '/images/update%20photos/WhatsApp%20Image%202026-12-31%20at%204.11.38%20PM%20(1).jpeg',
      '/images/update%20photos/WhatsApp%20Image%202026-12-31%20at%204.11.38%20PM%20(2).jpeg',
      '/images/update%20photos/WhatsApp%20Image%202026-12-31%20at%204.11.39%20PM.jpeg',
      '/images/update%20photos/WhatsApp%20Image%202026-12-31%20at%204.11.39%20PM%20(1).jpeg',
      '/images/update%20photos/WhatsApp%20Image%202026-12-31%20at%204.11.39%20PM%20(2).jpeg',
      '/images/update%20photos/WhatsApp%20Image%202026-12-31%20at%204.11.40%20PM.jpeg',
      '/images/update%20photos/WhatsApp%20Image%202026-12-31%20at%204.11.40%20PM%20(1).jpeg',
      '/images/update%20photos/WhatsApp%20Image%202026-12-31%20at%204.11.40%20PM%20(2).jpeg',
      '/images/update%20photos/WhatsApp%20Image%202026-12-31%20at%204.11.41%20PM.jpeg',
      '/images/update%20photos/WhatsApp%20Image%202026-12-31%20at%204.11.41%20PM%20(1).jpeg',
      '/images/update%20photos/WhatsApp%20Image%202026-12-31%20at%204.11.42%20PM.jpeg',
      '/images/update%20photos/WhatsApp%20Image%202026-12-31%20at%204.11.42%20PM%20(1).jpeg',
      '/images/update%20photos/WhatsApp%20Image%202026-12-31%20at%204.11.42%20PM%20(2).jpeg',
      '/images/update%20photos/WhatsApp%20Image%202026-12-31%20at%204.11.43%20PM.jpeg'
    ];

    const cards = Array.from(highlightsGrid.querySelectorAll('.highlight-2027-card'));
    let offset = 0;
    setInterval(() => {
      offset = (offset + 4) % HIGHLIGHTS_2027_SLIDES.length;
      cards.forEach((card, idx) => {
        const slideIndex = (offset + idx) % HIGHLIGHTS_2027_SLIDES.length;
        const src = HIGHLIGHTS_2027_SLIDES[slideIndex];
        card.classList.add('is-swapping');
        setTimeout(() => {
          const img = card.querySelector('img');
          if (img) {
            img.src = src;
            img.alt = `Karakoram Calling Treks 2027 guest highlight ${slideIndex + 1} — Northern Pakistan adventure`;
          }
          card.classList.remove('is-swapping');
        }, 280);
      });
    }, 4500);
  }

});
