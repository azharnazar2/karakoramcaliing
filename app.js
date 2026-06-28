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
            From <span>$${pkg.priceUSD}</span> / Approx ₨${pkg.pricePKR.toLocaleString()}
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
      if (destination === 'Skardu') matchedTrip = 'K2 Base Camp Trek & Gondogoro La';
      if (destination === 'Fairy Meadows') matchedTrip = 'Nanga Parbat Base Camp';
      if (destination === 'Karakoram') matchedTrip = 'Five 8000m Base Camps Trek';
      if (destination === 'Hunza') matchedTrip = 'Spantik Expedition';
      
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

      setTimeout(() => {
        showToast('Thanks — your inquiry has been received. Our team will contact you soon.', 'success');
        
        leadForm.reset();
        submitBtn.textContent = originalText;
        submitBtn.disabled = false;

        // Custom template message redirect
        setTimeout(() => {
          const waText = encodeURIComponent(`Hi Karakoram Calling! I just submitted an inquiry. My details:
Name: ${fullName}
Trip: ${trip}
Preferred Month: ${month}
Group Size: ${size}
Message: ${msg}`);
          const waUrl = `https://wa.me/923555294966?text=${waText}`;
          window.open(waUrl, '_blank');
        }, 1200);

      }, 1500);

    });
  }

});
