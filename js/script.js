/**
 * ============================================================================
 * STACKLY — HAUTE JOAILLERIE | EXACT SCROLL-SCRUB ANIMATION ENGINE
 * 
 * Recreates the exact layout and scroll mechanics from reference:
 *   1. Initial State (scroll = 0):
 *      - Top-Left: "Pearl" in solid luxury champagne gold sitting directly above Left Box.
 *      - Left Box: Framed with border line [ ✦ Timeless beauty | hero2.webp ].
 *      - Center: 3D Solitaire ring towering with diamond rising into Pearl zone.
 *      - Right Box: Framed with border line [ hero 1.webp | ✦ Timeless beauty ].
 *      - Bottom-Right: "Poise" in gold directly below the middle row.
 * 
 *   2. Scrolling Down:
 *      - Ring glides UPWARDS out through the top of the viewport.
 *      - Left and Right bordered boxes glide smoothly TOWARDS THE CENTER.
 *      - When fully scrolled, both boxes touch seamlessly in the center.
 *      - "Pearl" fades and glides up.
 *      - Bottom-left CTA buttons ("Visit shop" & "Contact") glide in.
 * 
 *   3. Scrolling Up:
 *      - Everything reverses seamlessly back to the exact initial corner positions.
 * ============================================================================
 */

document.addEventListener('DOMContentLoaded', () => {
  document.body.classList.add('js-loaded');

  // --- DOM References ---
  const heroScrollTrack = document.getElementById('heroScrollTrack');
  const heroSilkBg = document.getElementById('heroSilkBg');
  const bandUnitLeft = document.getElementById('bandUnitLeft');
  const bandUnitRight = document.getElementById('bandUnitRight');
  const ringContainer = document.getElementById('ringContainer');
  const heroRingImg = document.getElementById('heroRingImg');
  const headlineTop = document.getElementById('headlineTop');
  const headlineBottom = document.getElementById('headlineBottom');
  const bottomCtaGroup = document.getElementById('bottomCtaGroup');
  const navbar = document.getElementById('navbar');
  const menuToggle = document.getElementById('menuToggle');
  const navMenu = document.getElementById('navMenu');

  // --- Animation State ---
  let targetProgress = 0;
  let currentProgress = 0;
  const lerpFactor = 0.12; // Butter-smooth 60fps/120fps interpolation

  let leftTravelDistance = 0;
  let rightTravelDistance = 0;
  let ringTravelDistance = 0;

  // --- Calculate Exact Alignment Coordinates ---
  function calculateDistances() {
    if (!bandUnitLeft || !bandUnitRight) return;

    // Temporarily reset transform to measure un-transformed layout positions
    bandUnitLeft.style.transform = 'translate3d(0, 0, 0)';
    bandUnitRight.style.transform = 'translate3d(0, 0, 0)';

    const windowWidth = window.innerWidth;
    const windowHeight = window.innerHeight;
    const centerX = windowWidth / 2;

    const leftRect = bandUnitLeft.getBoundingClientRect();
    const rightRect = bandUnitRight.getBoundingClientRect();

    // Distance for Left Unit to travel right so its right edge touches centerX
    leftTravelDistance = centerX - leftRect.right;

    // Distance for Right Unit to travel left so its left edge touches centerX
    rightTravelDistance = rightRect.left - centerX;

    // Distance for the Ring to travel completely up and above the screen
    const isMobile = windowWidth <= 768;
    ringTravelDistance = isMobile ? (windowHeight * 0.75 + 120) : (windowHeight * 0.95 + 240);

    // Reapply current progress transform
    applyTransforms(currentProgress);
  }

  // --- Calculate Scroll Progress (0 to 1) ---
  function updateScrollProgress() {
    if (!heroScrollTrack) return;

    const scrollY = window.scrollY || window.pageYOffset;
    const trackTop = heroScrollTrack.offsetTop;
    const trackHeight = heroScrollTrack.offsetHeight;
    const windowHeight = window.innerHeight;
    const maxScroll = trackHeight - windowHeight;

    if (maxScroll <= 0) return;

    let progress = (scrollY - trackTop) / maxScroll;
    targetProgress = Math.max(0, Math.min(1, progress));
  }

  // --- Apply All Transforms Based on Progress (0 to 1) ---
  function applyTransforms(p) {
    const isMobile = window.innerWidth <= 768;

    // 1. Left Box: moves towards the center from left position
    if (bandUnitLeft) {
      const moveX = p * leftTravelDistance;
      bandUnitLeft.style.transform = `translate3d(${moveX}px, 0, 0)`;
    }

    // 2. Right Box: moves towards the center from right position
    if (bandUnitRight) {
      const moveX = -p * rightTravelDistance;
      bandUnitRight.style.transform = `translate3d(${moveX}px, 0, 0)`;
    }

    // 3. Ring: moves UPwards (soaring through the top of the viewport)
    if (ringContainer) {
      const ringMoveY = p * ringTravelDistance;
      ringContainer.style.transform = `translate(-50%, calc(-50% - ${ringMoveY}px))`;
      if (isMobile) {
        // Smoothly fade ring on mobile as it elevates so it doesn't leave lingering artifacts
        const ringOpacity = Math.max(0, 1 - p * 1.5);
        ringContainer.style.opacity = ringOpacity;
      } else {
        ringContainer.style.opacity = '1';
      }
    }

    // 4. Headline Top "Pearl": fades and moves up
    if (headlineTop) {
      const pearOpacity = Math.max(0, 1 - p * 1.8);
      const pearMoveY = -p * (isMobile ? 45 : 80);
      headlineTop.style.opacity = pearOpacity;
      headlineTop.style.transform = `translateY(${pearMoveY}px)`;
    }

    // 5. Headline Bottom "Poise": visible initially, fades and moves down as boxes merge
    if (headlineBottom) {
      const poisOpacity = Math.max(0, 1 - p * 1.8);
      const poisMoveY = p * (isMobile ? 45 : 80);
      headlineBottom.style.opacity = poisOpacity;
      headlineBottom.style.transform = `translateY(${poisMoveY}px)`;
    }

    // 6. Bottom CTA Buttons ("Visit shop" & "Contact")
    if (bottomCtaGroup) {
      if (isMobile) {
        // On mobile: Always visible, accessible and perfectly centered!
        const mobileOpacity = Math.max(0.9, Math.min(1, 0.9 + p * 0.1));
        const mobileMoveY = (1 - p) * 10;
        bottomCtaGroup.style.opacity = mobileOpacity;
        bottomCtaGroup.style.transform = `translateY(${mobileMoveY}px)`;
      } else {
        // On desktop: cinematic scrub reveal as boxes merge
        const ctaProgress = Math.max(0, Math.min(1, (p - 0.2) / 0.65));
        const ctaMoveY = (1 - ctaProgress) * 35;
        bottomCtaGroup.style.opacity = ctaProgress;
        bottomCtaGroup.style.transform = `translateY(${ctaMoveY}px)`;
      }
    }

    // 7. Silk Background subtle parallax
    if (heroSilkBg) {
      heroSilkBg.style.transform = `translate3d(0, ${p * (isMobile ? 25 : 45)}px, 0) scale(1.02)`;
    }
  }

  // --- Mouse 3D Gyro Parallax (Subtle luxury responsiveness) ---
  let mouse = { x: 0, y: 0, targetX: 0, targetY: 0 };
  window.addEventListener('mousemove', (e) => {
    const halfW = window.innerWidth / 2;
    const halfH = window.innerHeight / 2;
    mouse.targetX = (e.clientX - halfW) / halfW;
    mouse.targetY = (e.clientY - halfH) / halfH;
  });

  // --- RAF Animation Loop ---
  function renderLoop() {
    // Smooth lerp for scroll scrub
    currentProgress += (targetProgress - currentProgress) * lerpFactor;
    if (Math.abs(targetProgress - currentProgress) < 0.0005) {
      currentProgress = targetProgress;
    }

    applyTransforms(currentProgress);

    // Subtle 3D tilt on the ring with mouse
    if (heroRingImg) {
      mouse.x += (mouse.targetX - mouse.x) * 0.08;
      mouse.y += (mouse.targetY - mouse.y) * 0.08;
      const tiltX = mouse.y * -7;
      const tiltY = mouse.x * 10;
      heroRingImg.style.transform = `perspective(800px) rotateX(${tiltX}deg) rotateY(${tiltY}deg)`;
    }

    requestAnimationFrame(renderLoop);
  }

  // --- Sticky Header Scroll Controller ---
  function handleNavbarScroll() {
    if (!navbar) return;
    if (window.scrollY > 30) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  }

  // --- Event Listeners ---
  window.addEventListener('scroll', () => {
    updateScrollProgress();
    updateTransitionSection();
    handleNavbarScroll();
  }, { passive: true });

  window.addEventListener('resize', () => {
    calculateDistances();
    updateScrollProgress();
    updateTransitionSection();
    handleNavbarScroll();
  });

  handleNavbarScroll();

  // --- Mobile Navigation Drawer & Accordion Controller ---
  const closeMobileMenuBtn = document.getElementById('closeMobileMenuBtn');
  const mobileNavBackdrop = document.getElementById('mobileNavBackdrop');
  const jewelryNavItem = document.getElementById('jewelryNavItem');
  const jewelryDropdownToggle = document.getElementById('jewelryDropdownToggle');
  const jewelryChevronBtn = document.getElementById('jewelryChevronBtn');

  function openMobileMenu() {
    if (navMenu) {
      navMenu.classList.add('mobile-active');
      document.body.classList.add('mobile-menu-locked');
    }
    if (menuToggle) menuToggle.classList.add('active');
    if (mobileNavBackdrop) mobileNavBackdrop.classList.add('active');
  }

  function closeMobileMenu() {
    if (navMenu) {
      navMenu.classList.remove('mobile-active');
      document.body.classList.remove('mobile-menu-locked');
    }
    if (menuToggle) menuToggle.classList.remove('active');
    if (mobileNavBackdrop) mobileNavBackdrop.classList.remove('active');
    if (jewelryNavItem) jewelryNavItem.classList.remove('dropdown-open');
  }

  if (menuToggle) {
    menuToggle.addEventListener('click', (e) => {
      e.stopPropagation();
      if (navMenu && navMenu.classList.contains('mobile-active')) {
        closeMobileMenu();
      } else {
        openMobileMenu();
      }
    });
  }

  if (closeMobileMenuBtn) {
    closeMobileMenuBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      closeMobileMenu();
    });
  }

  if (mobileNavBackdrop) {
    mobileNavBackdrop.addEventListener('click', () => {
      closeMobileMenu();
    });
  }

  // Close mobile drawer on Escape key
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && navMenu && navMenu.classList.contains('mobile-active')) {
      closeMobileMenu();
    }
  });

  // Mobile Accordion Toggle for Jewelry Submenu
  if (jewelryChevronBtn && jewelryNavItem) {
    jewelryChevronBtn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      jewelryNavItem.classList.toggle('dropdown-open');
    });
  }

  // Auto-close mobile drawer when any link or button inside is clicked (excluding the chevron toggle)
  if (navMenu) {
    const mobileLinks = navMenu.querySelectorAll('a, button');
    mobileLinks.forEach(link => {
      if (link === jewelryChevronBtn || link === closeMobileMenuBtn) return;
      link.addEventListener('click', () => {
        closeMobileMenu();
      });
    });
  }

  // --- Header-Aware Smooth Scrolling for Anchor Links ---
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
      const targetId = this.getAttribute('href');
      if (!targetId || targetId === '#' || targetId === '#contactModal' || targetId === '#loginModal') return;
      const targetElement = document.querySelector(targetId);
      if (targetElement) {
        e.preventDefault();
        closeMobileMenu();
        const headerHeight = (navbar ? navbar.offsetHeight : 80);
        const elementPosition = targetElement.getBoundingClientRect().top + window.pageYOffset;
        const offsetPosition = elementPosition - headerHeight;
        window.scrollTo({
          top: Math.max(0, offsetPosition),
          behavior: 'smooth'
        });
      }
    });
  });

  // ==========================================================================
  // SECTION 4: OUR PHILOSOPHY & ARTISTRY (GSAP SCROLLTRIGGER & CAPSULE MOTION)
  // Exact Match to Master Prompt: Masked Line Reveals, Staggered Timelines,
  // Glowing Ambient Backdrop & 3D Interactive Media Capsule Parallax
  // ==========================================================================
  if (window.gsap && window.ScrollTrigger) {
    gsap.registerPlugin(ScrollTrigger);

    const aboutSection = document.getElementById('about');
    if (aboutSection) {
      // Orchestrated Entrance Timeline triggered on scroll
      const storyTimeline = gsap.timeline({
        scrollTrigger: {
          trigger: aboutSection,
          start: 'top 85%',
          toggleActions: 'play none none none'
        }
      });

      // 1. Top-left small descriptive badge/eyebrow
      storyTimeline.from('#storyEyebrow', {
        y: 24,
        opacity: 0,
        duration: 0.8,
        ease: 'power3.out'
      });

      // 2. Main Headline Masked Multi-Line Reveals (yPercent 105 -> 0)
      const headlineRevealers = aboutSection.querySelectorAll('.headline-revealer');
      if (headlineRevealers.length > 0) {
        storyTimeline.from(headlineRevealers, {
          yPercent: 105,
          duration: 1.15,
          stagger: 0.18,
          ease: 'power4.out'
        }, '-=0.5');
      }

      // 3. Refined body copy paragraph
      storyTimeline.from('#storyDescription', {
        y: 28,
        opacity: 0,
        duration: 0.9,
        ease: 'power3.out'
      }, '-=0.7');

      // 4. Staggered Stat / Pillar Metric Blocks
      const storyPillars = aboutSection.querySelectorAll('.story-pillars .pillar-item');
      if (storyPillars.length > 0) {
        storyTimeline.from(storyPillars, {
          y: 25,
          opacity: 0,
          stagger: 0.12,
          duration: 0.8,
          ease: 'power3.out'
        }, '-=0.6');
      }

      // 5. Solid metallic gold accent badge & button block
      storyTimeline.from('#storyActionWrapper', {
        y: 22,
        opacity: 0,
        scale: 0.95,
        duration: 0.75,
        ease: 'back.out(1.5)'
      }, '-=0.5');

      // 6. Right-side Dual Showcase Cards Entrance Animations
      storyTimeline.from('#primaryShowcaseCard', {
        x: 60,
        y: 30,
        opacity: 0,
        scale: 0.94,
        duration: 1.25,
        ease: 'power3.out'
      }, '-=0.8');

      storyTimeline.from('#secondaryShowcaseCard', {
        x: -50,
        y: 60,
        opacity: 0,
        scale: 0.92,
        duration: 1.35,
        ease: 'power3.out'
      }, '-=1.0');

      // 7. Ambient glowing backdrops smooth expansion
      storyTimeline.from('.showcase-ambient-glow', {
        scale: 0.5,
        opacity: 0,
        stagger: 0.2,
        duration: 1.4,
        ease: 'power2.out'
      }, '-=1.1');

      // Continuous Organic Floating Sine Physics (Dual Layers)
      gsap.to('#primaryShowcaseCard', {
        y: -10,
        duration: 4.2,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut'
      });

      gsap.to('#secondaryShowcaseCard', {
        y: 12,
        duration: 3.6,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
        delay: 0.7
      });
    }
  }

  // Interactive 3D Cursor Tilt & Opposing Parallax on Dual Showcase Stage
  const dualStage = document.getElementById('dualShowcaseStage');
  const primaryCard = document.getElementById('primaryShowcaseCard');
  const secondaryCard = document.getElementById('secondaryShowcaseCard');

  if (dualStage && primaryCard && secondaryCard) {
    dualStage.addEventListener('mousemove', (e) => {
      const rect = dualStage.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;

      const tiltX = -y * 14;
      const tiltY = x * 16;
      primaryCard.style.transform = `perspective(1000px) rotateX(${tiltX}deg) rotateY(${tiltY}deg) scale(1.02)`;

      const secTiltX = -y * 18;
      const secTiltY = x * 20;
      const secMoveX = x * 28;
      const secMoveY = y * 22;
      secondaryCard.style.transform = `perspective(1000px) rotateX(${secTiltX}deg) rotateY(${secTiltY}deg) translate3d(${secMoveX}px, ${secMoveY}px, 35px)`;
    });

    dualStage.addEventListener('mouseleave', () => {
      primaryCard.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale(1)';
      secondaryCard.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) translate3d(0, 0, 0)';
    });
  }

  // ==========================================================================
  // "COLLECTIONS" SHOWCASE SECTION (HAND FLOATING & 3D PARALLAX ENGINE)
  // Replicates the floating hand model with 3D cursor-tracking depth physics
  // and opposing background typography parallax.
  // ==========================================================================
  const collectionsSection = document.getElementById('collections');
  const collectionsBgText = document.getElementById('collectionsBgText');
  const collectionsHandStage = document.getElementById('collectionsHandStage');
  const collectionsHandImg = document.getElementById('collectionsHandImg');
  const collectionsNarrative = document.getElementById('collectionsNarrative');

  // Scroll Entrance Observer for Collections Section
  if (collectionsSection && 'IntersectionObserver' in window) {
    const collectionsObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          collectionsSection.classList.add('in-view');
          collectionsObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.16 });

    collectionsObserver.observe(collectionsSection);
  } else if (collectionsSection) {
    collectionsSection.classList.add('in-view');
  }

  // Interactive 3D Cursor Parallax Physics on Collections Section
  if (collectionsSection && collectionsHandStage) {
    let mouseParallax = { currentX: 0, currentY: 0, targetX: 0, targetY: 0 };

    collectionsSection.addEventListener('mousemove', (e) => {
      const rect = collectionsSection.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5; // -0.5 to +0.5
      const y = (e.clientY - rect.top) / rect.height - 0.5; // -0.5 to +0.5
      mouseParallax.targetX = x;
      mouseParallax.targetY = y;
    });

    collectionsSection.addEventListener('mouseleave', () => {
      mouseParallax.targetX = 0;
      mouseParallax.targetY = 0;
    });

    // Smooth RAF interpolation loop for the 3D hand depth physics
    function renderCollectionsParallax() {
      // Butter-smooth lerp towards target
      mouseParallax.currentX += (mouseParallax.targetX - mouseParallax.currentX) * 0.08;
      mouseParallax.currentY += (mouseParallax.targetY - mouseParallax.currentY) * 0.08;

      if (collectionsSection.classList.contains('in-view')) {
        const tiltX = -mouseParallax.currentY * 16;
        const tiltY = mouseParallax.currentX * 22;
        const moveHandX = mouseParallax.currentX * 36;
        const moveHandY = mouseParallax.currentY * 26;

        // Foreground Hand Stage 3D tilt & translation
        collectionsHandStage.style.transform = `perspective(1200px) rotateX(${tiltX.toFixed(2)}deg) rotateY(${tiltY.toFixed(2)}deg) translate3d(${moveHandX.toFixed(1)}px, ${moveHandY.toFixed(1)}px, 40px)`;

        // Background large "collections" text moves with opposing parallax layer for true 3D depth
        if (collectionsBgText) {
          const moveTextX = -mouseParallax.currentX * 24;
          const moveTextY = -mouseParallax.currentY * 16;
          collectionsBgText.style.transform = `translate3d(${moveTextX.toFixed(1)}px, ${moveTextY.toFixed(1)}px, 0px) scale(1)`;
        }
      }

      requestAnimationFrame(renderCollectionsParallax);
    }
    requestAnimationFrame(renderCollectionsParallax);
  }

  // --- PRODUCT CATALOG GRID INTERACTIONS & SCROLL REVEAL (AOS / GSAP-GRADE) ---
  const catalogRows = document.querySelectorAll('.catalog-row');
  const filterTabs = document.querySelectorAll('.filter-tab');

  // Filter Tabs filtering behavior
  if (filterTabs.length > 0) {
    filterTabs.forEach(tab => {
      tab.addEventListener('click', (e) => {
        e.preventDefault();

        // 1. Update Active Filter Tab UI & ARIA
        filterTabs.forEach(t => {
          t.classList.remove('active');
          t.setAttribute('aria-selected', 'false');
        });
        tab.classList.add('active');
        tab.setAttribute('aria-selected', 'true');

        const selectedFilter = (tab.getAttribute('data-filter') || 'all').toLowerCase().trim();

        // 2. Filter Rows and Cards
        catalogRows.forEach(row => {
          const rowCategory = (row.getAttribute('data-category') || '').toLowerCase().trim();

          // Check if row matches the selected category filter
          const rowMatches = (
            selectedFilter === 'all' ||
            rowCategory === selectedFilter ||
            (selectedFilter === 'rings' && rowCategory.includes('ring')) ||
            (selectedFilter === 'ring' && rowCategory.includes('ring')) ||
            (selectedFilter === 'earrings' && (rowCategory.includes('ear') || rowCategory.includes('earing'))) ||
            (selectedFilter === 'earings' && (rowCategory.includes('ear') || rowCategory.includes('earing'))) ||
            (selectedFilter === 'bracelets' && rowCategory.includes('bracelet')) ||
            (selectedFilter === 'bracelet' && rowCategory.includes('bracelet')) ||
            (selectedFilter === 'nacelace' && (rowCategory.includes('nacelace') || rowCategory.includes('necklace'))) ||
            (selectedFilter === 'necklace' && (rowCategory.includes('nacelace') || rowCategory.includes('necklace'))) ||
            (selectedFilter === 'vault' && rowCategory.includes('vault'))
          );

          if (rowMatches) {
            // Restore row display and trigger crisp staggered reveal
            row.style.display = '';
            row.style.opacity = '1';
            row.style.transform = 'translateY(0)';

            const cards = row.querySelectorAll('.catalog-card');
            cards.forEach((card, idx) => {
              card.style.display = '';
              card.style.opacity = '0';
              card.style.transform = 'translateY(14px)';
              setTimeout(() => {
                card.style.transition = 'opacity 0.4s cubic-bezier(0.16, 1, 0.3, 1), transform 0.4s cubic-bezier(0.16, 1, 0.3, 1)';
                card.style.opacity = '1';
                card.style.transform = 'translateY(0)';
              }, idx * 60 + 20);
            });
          } else {
            // Hide non-matching category row completely
            row.style.display = 'none';
            row.style.opacity = '0';
          }
        });

        // 3. Vault Signature items filter
        const vaultCards = document.querySelectorAll('.curated-card');
        if (vaultCards.length > 0) {
          vaultCards.forEach(vCard => {
            const vCat = (vCard.getAttribute('data-cat') || '').toLowerCase().trim();
            const vMatches = (
              selectedFilter === 'all' ||
              (selectedFilter === 'rings' && (vCat.includes('ring') || vCat.includes('solitaire') || vCat.includes('band'))) ||
              (selectedFilter === 'earrings' && (vCat.includes('ear') || vCat.includes('drop'))) ||
              (selectedFilter === 'bracelets' && (vCat.includes('bracelet') || vCat.includes('cuff') || vCat.includes('link')))
            );

            if (selectedFilter === 'all' || vMatches) {
              vCard.style.display = '';
              vCard.style.opacity = '1';
            } else {
              vCard.style.display = 'none';
              vCard.style.opacity = '0';
            }
          });
        }
      });
    });
  }

  // --- MAGNETIC BUTTON MICRO-INTERACTIONS ---
  const magneticButtons = document.querySelectorAll('.product-arrow-btn, .card-add-cart-btn, .card-wishlist-btn, .slider-btn, .split-btn, .story-outline-btn, .story-gold-btn, .banner-cta-btn, .btn-view-all, .btn-explore-collections, .hand-sparkle-hotspot, .nav-icon-link, .video-play-btn, .hud-ctrl-btn, .pav-wishlist-btn, .pav-add-btn');
  magneticButtons.forEach(btn => {
    btn.addEventListener('mousemove', (e) => {
      const rect = btn.getBoundingClientRect();
      const pullX = (e.clientX - (rect.left + rect.width / 2)) * 0.28;
      const pullY = (e.clientY - (rect.top + rect.height / 2)) * 0.28;
      btn.style.transform = `translate3d(${pullX}px, ${pullY}px, 0)`;
    });

    btn.addEventListener('mouseleave', () => {
      btn.style.transform = 'translate3d(0, 0, 0)';
    });
  });

  // ==========================================================================
  // SHOPPING BAG & WISHLIST REACTIVE STATE MANAGEMENT
  // ==========================================================================
  let cart = [];
  let wishlist = [];

  // Safe LocalStorage Persistence for Cross-Page Synchronization
  try {
    const savedCart = localStorage.getItem('maison_stackly_cart');
    if (savedCart) {
      const parsedCart = JSON.parse(savedCart);
      if (Array.isArray(parsedCart)) cart = parsedCart;
    }
    const savedWishlist = localStorage.getItem('maison_stackly_wishlist');
    if (savedWishlist) {
      const parsedWishlist = JSON.parse(savedWishlist);
      if (Array.isArray(parsedWishlist)) wishlist = parsedWishlist;
    }
  } catch (err) {
    // Graceful fallback for non-storage environments
  }

  function persistCartAndWishlist() {
    try {
      localStorage.setItem('maison_stackly_cart', JSON.stringify(cart));
      localStorage.setItem('maison_stackly_wishlist', JSON.stringify(wishlist));
    } catch (err) {}
  }

  // Helper to ensure thumbnail image paths work across root and /html/ folders
  function resolveAssetPath(imgSrc) {
    if (!imgSrc) return '';
    const inHtmlFolder = window.location.pathname.includes('/html/') || window.location.pathname.includes('\\html\\');
    if (inHtmlFolder) {
      if (imgSrc.startsWith('../')) return imgSrc;
      return '../' + imgSrc;
    } else {
      if (imgSrc.startsWith('../')) return imgSrc.replace(/^\.\.\//, '');
      return imgSrc;
    }
  }

  const cartDrawer = document.getElementById('cartDrawer');
  const wishlistDrawer = document.getElementById('wishlistDrawer');
  const drawerBackdrop = document.getElementById('drawerBackdrop');
  const closeCartBtn = document.getElementById('closeCartBtn');
  const closeWishlistBtn = document.getElementById('closeWishlistBtn');
  const cartBadge = document.getElementById('cartBadge');
  const wishlistBadge = document.getElementById('wishlistBadge');
  const cartDrawerCount = document.getElementById('cartDrawerCount');
  const wishlistDrawerCount = document.getElementById('wishlistDrawerCount');
  const cartItemsList = document.getElementById('cartItemsList');
  const wishlistItemsList = document.getElementById('wishlistItemsList');
  const cartSubtotal = document.getElementById('cartSubtotal');
  const thresholdBar = document.getElementById('thresholdBar');
  const thresholdLabel = document.getElementById('thresholdLabel');
  const navCartBtn = document.getElementById('navCartBtn');
  const navWishlistBtn = document.getElementById('navWishlistBtn');
  const continueShoppingBtn = document.getElementById('continueShoppingBtn');
  const moveAllWishlistBtn = document.getElementById('moveAllWishlistBtn');
  const checkoutBtn = document.getElementById('checkoutBtn');

  // --- Drawer Open / Close Functions ---
  function openCartDrawer() {
    if (!cartDrawer) return;
    closeWishlistDrawer(false);
    cartDrawer.classList.add('open');
    if (drawerBackdrop) drawerBackdrop.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeCartDrawer() {
    if (cartDrawer) cartDrawer.classList.remove('open');
    if (drawerBackdrop && (!wishlistDrawer || !wishlistDrawer.classList.contains('open'))) {
      drawerBackdrop.classList.remove('open');
      document.body.style.overflow = '';
    }
  }

  function openWishlistDrawer() {
    if (!wishlistDrawer) return;
    closeCartDrawer();
    wishlistDrawer.classList.add('open');
    if (drawerBackdrop) drawerBackdrop.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeWishlistDrawer(unlockScroll = true) {
    if (wishlistDrawer) wishlistDrawer.classList.remove('open');
    if (drawerBackdrop && (!cartDrawer || !cartDrawer.classList.contains('open'))) {
      drawerBackdrop.classList.remove('open');
      if (unlockScroll) document.body.style.overflow = '';
    }
  }

  // Event Listeners for Drawers
  if (navCartBtn) {
    navCartBtn.addEventListener('click', (e) => {
      e.preventDefault();
      if (cartDrawer) {
        openCartDrawer();
      } else {
        window.location.href = 'shop.html';
      }
    });
  }
  if (navWishlistBtn) {
    navWishlistBtn.addEventListener('click', (e) => {
      e.preventDefault();
      if (wishlistDrawer) {
        openWishlistDrawer();
      } else {
        window.location.href = 'shop.html';
      }
    });
  }
  if (closeCartBtn) closeCartBtn.addEventListener('click', closeCartDrawer);
  if (closeWishlistBtn) closeWishlistBtn.addEventListener('click', () => closeWishlistDrawer(true));
  if (drawerBackdrop) drawerBackdrop.addEventListener('click', () => { closeCartDrawer(); closeWishlistDrawer(true); });
  if (continueShoppingBtn) {
    continueShoppingBtn.addEventListener('click', (e) => {
      window.location.href = '404.html';
    });
  }

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeCartDrawer();
      closeWishlistDrawer(true);
    }
  });

  // --- Floating Particle Burst ---
  function spawnFloatingPlusOne(x, y, text = '+1') {
    const p = document.createElement('div');
    p.className = 'floating-plus-one';
    p.textContent = text;
    p.style.left = `${x || window.innerWidth / 2}px`;
    p.style.top = `${y || window.innerHeight / 2}px`;
    document.body.appendChild(p);
    setTimeout(() => p.remove(), 900);
  }

  // --- Cart Calculations & Render ---
  function updateCartUI() {
    persistCartAndWishlist();
    const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.qty), 0);

    if (cartBadge) {
      cartBadge.textContent = totalItems;
      cartBadge.classList.add('pop');
      setTimeout(() => cartBadge.classList.remove('pop'), 400);
    }
    if (cartDrawerCount) cartDrawerCount.textContent = totalItems;
    if (cartSubtotal) cartSubtotal.textContent = `$ ${subtotal.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} USD`;

    // Free courier delivery progress bar ($5,000 threshold)
    const thresholdGoal = 5000;
    const progressPercent = Math.min(100, Math.round((subtotal / thresholdGoal) * 100));
    if (thresholdBar) thresholdBar.style.width = `${progressPercent}%`;

    if (thresholdLabel) {
      if (subtotal >= thresholdGoal) {
        thresholdLabel.innerHTML = `<span style="color: #dfceb5;">✦ Complimentary Worldwide Insured Delivery Unlocked!</span>`;
      } else {
        const remaining = (thresholdGoal - subtotal).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
        thresholdLabel.innerHTML = `<span>Add $${remaining} more for Complimentary Insured Courier Delivery</span>`;
      }
    }

    renderCartItems();
  }

  function renderCartItems() {
    if (!cartItemsList) return;
    if (cart.length === 0) {
      cartItemsList.innerHTML = `
        <div class="drawer-empty-state">
          <i class="fa-solid fa-gem empty-icon"></i>
          <h4 class="empty-title">Your shopping bag is empty</h4>
          <p class="empty-desc">Discover our rare solitaire diamonds and handcrafted 18K gold specimens.</p>
          <button class="empty-btn" id="emptyExploreBtn">Explore Catalog</button>
        </div>
      `;
      const btn = document.getElementById('emptyExploreBtn');
      if (btn) {
        btn.addEventListener('click', () => {
          closeCartDrawer();
          const inHtmlFolder = window.location.pathname.includes('/html/') || window.location.pathname.includes('\\html\\');
          const isShopPage = window.location.pathname.endsWith('shop.html');
          if (isShopPage) {
            window.location.hash = '#shop';
          } else {
            window.location.href = inHtmlFolder ? 'shop.html' : 'shop.html';
          }
        });
      }
      return;
    }

    cartItemsList.innerHTML = cart.map(item => `
      <div class="drawer-item-card" data-id="${item.id}">
        <div class="drawer-item-thumb">
          <img src="${resolveAssetPath(item.img)}" alt="${item.name}">
        </div>
        <div class="drawer-item-info">
          <div class="drawer-item-top">
            <div>
              <span class="drawer-item-cat">${item.cat || 'Specimen'}</span>
              <h5 class="drawer-item-name">${item.name}</h5>
            </div>
            <button class="drawer-item-remove-btn" data-id="${item.id}" aria-label="Remove item">
              <i class="fa-regular fa-trash-can"></i>
            </button>
          </div>
          <div class="drawer-item-bottom">
            <span class="drawer-item-price">$ ${(item.price * item.qty).toLocaleString('en-US', { minimumFractionDigits: 2 })} USD</span>
            <div class="drawer-qty-control">
              <button class="qty-btn qty-minus" data-id="${item.id}">-</button>
              <span class="qty-display">${item.qty}</span>
              <button class="qty-btn qty-plus" data-id="${item.id}">+</button>
            </div>
          </div>
        </div>
      </div>
    `).join('');

    // Attach quantity and remove listeners
    cartItemsList.querySelectorAll('.qty-minus').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-id');
        const item = cart.find(x => x.id === id);
        if (item) {
          if (item.qty > 1) {
            item.qty--;
          } else {
            cart = cart.filter(x => x.id !== id);
          }
          updateCartUI();
        }
      });
    });

    cartItemsList.querySelectorAll('.qty-plus').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-id');
        const item = cart.find(x => x.id === id);
        if (item) {
          item.qty++;
          updateCartUI();
        }
      });
    });

    cartItemsList.querySelectorAll('.drawer-item-remove-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-id');
        cart = cart.filter(x => x.id !== id);
        updateCartUI();
      });
    });
  }

  function addToCart(item, clientX, clientY) {
    const existing = cart.find(x => x.id === item.id);
    if (existing) {
      existing.qty++;
    } else {
      cart.push({ ...item, qty: 1 });
    }
    spawnFloatingPlusOne(clientX, clientY, '+1');
    updateCartUI();
    openCartDrawer();
  }

  // --- Wishlist System ---
  function updateWishlistUI() {
    persistCartAndWishlist();
    if (wishlistBadge) {
      wishlistBadge.textContent = wishlist.length;
      wishlistBadge.classList.add('pop');
      setTimeout(() => wishlistBadge.classList.remove('pop'), 400);
    }
    if (wishlistDrawerCount) wishlistDrawerCount.textContent = wishlist.length;

    // Synchronize heart button active states across all cards
    document.querySelectorAll('.card-wishlist-btn').forEach(btn => {
      const id = btn.getAttribute('data-id');
      const isSaved = wishlist.some(x => x.id === id);
      if (isSaved) {
        btn.classList.add('active');
        btn.innerHTML = '<i class="fa-solid fa-heart"></i>';
      } else {
        btn.classList.remove('active');
        btn.innerHTML = '<i class="fa-regular fa-heart"></i>';
      }
    });

    renderWishlistItems();
  }

  function renderWishlistItems() {
    if (!wishlistItemsList) return;
    if (wishlist.length === 0) {
      wishlistItemsList.innerHTML = `
        <div class="drawer-empty-state">
          <i class="fa-regular fa-heart empty-icon"></i>
          <h4 class="empty-title">Your wishlist is empty</h4>
          <p class="empty-desc">Click the heart icon on any jewelry specimen to save your personal favorites.</p>
        </div>
      `;
      return;
    }

    wishlistItemsList.innerHTML = wishlist.map(item => `
      <div class="drawer-item-card" data-id="${item.id}">
        <div class="drawer-item-thumb">
          <img src="${resolveAssetPath(item.img)}" alt="${item.name}">
        </div>
        <div class="drawer-item-info">
          <div class="drawer-item-top">
            <div>
              <span class="drawer-item-cat">${item.cat || 'Specimen'}</span>
              <h5 class="drawer-item-name">${item.name}</h5>
            </div>
            <button class="drawer-item-remove-btn wishlist-remove-btn" data-id="${item.id}" aria-label="Remove item">
              <i class="fa-solid fa-xmark"></i>
            </button>
          </div>
          <div class="drawer-item-bottom">
            <span class="drawer-item-price">$ ${item.price.toLocaleString('en-US', { minimumFractionDigits: 2 })} USD</span>
            <button class="card-add-cart-btn wishlist-move-btn" data-id="${item.id}" style="padding: 6px 12px; font-size: 0.68rem;">
              <i class="fa-solid fa-bag-shopping"></i> Add to Bag
            </button>
          </div>
        </div>
      </div>
    `).join('');

    // Attach listeners
    wishlistItemsList.querySelectorAll('.wishlist-remove-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-id');
        wishlist = wishlist.filter(x => x.id !== id);
        updateWishlistUI();
      });
    });

    wishlistItemsList.querySelectorAll('.wishlist-move-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = btn.getAttribute('data-id');
        const item = wishlist.find(x => x.id === id);
        if (item) {
          addToCart(item, e.clientX, e.clientY);
        }
      });
    });
  }

  function toggleWishlist(item, clientX, clientY) {
    const exists = wishlist.some(x => x.id === item.id);
    if (exists) {
      wishlist = wishlist.filter(x => x.id !== item.id);
    } else {
      wishlist.push(item);
      spawnFloatingPlusOne(clientX, clientY, '♥');
    }
    updateWishlistUI();
  }

  if (moveAllWishlistBtn) {
    moveAllWishlistBtn.addEventListener('click', () => {
      wishlist.forEach(item => {
        const existing = cart.find(x => x.id === item.id);
        if (existing) {
          existing.qty++;
        } else {
          cart.push({ ...item, qty: 1 });
        }
      });
      updateCartUI();
      openCartDrawer();
    });
  }

  if (checkoutBtn) {
    checkoutBtn.addEventListener('click', (e) => {
      window.location.href = '404.html';
    });
  }

  // --- Helper to Bulletproof Product Data Extraction from Any Element/Card ---
  function getProductFromElement(el) {
    const card = el.closest('.catalog-card, .curated-card, .pavilion-specimen-card');
    const id = el.getAttribute('data-id') || (card && card.getAttribute('data-id')) || 'specimen-0';
    const name = el.getAttribute('data-name') || (card && card.getAttribute('data-name')) || 'Haute Specimen';
    const price = parseFloat(el.getAttribute('data-price') || (card && card.getAttribute('data-price')) || 0);
    const cat = el.getAttribute('data-cat') || (card && card.getAttribute('data-cat')) || 'Haute Joaillerie';
    const img = el.getAttribute('data-img') || (card && card.getAttribute('data-img')) || '';
    return { id, name, price, cat, img };
  }

  // --- Expose Global Drawer & Cart Controls ---
  window.addToCart = addToCart;
  window.openCartDrawer = openCartDrawer;
  window.closeCartDrawer = closeCartDrawer;
  window.toggleWishlist = toggleWishlist;
  window.openWishlistDrawer = openWishlistDrawer;
  window.closeWishlistDrawer = closeWishlistDrawer;

  // Initialize and synchronize cart and wishlist across all pages
  updateCartUI();
  updateWishlistUI();

  // --- Attach Click Listeners to All Product Cards in Catalog & Curated Vault ---
  document.querySelectorAll('.card-add-cart-btn').forEach(btn => {
    btn.setAttribute('data-direct-bound', 'true');
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const product = getProductFromElement(btn);
      addToCart(product, e.clientX, e.clientY);
    });
  });

  document.querySelectorAll('.product-arrow-btn').forEach(btn => {
    btn.setAttribute('data-direct-bound', 'true');
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const product = getProductFromElement(btn);
      addToCart(product, e.clientX, e.clientY);
    });
  });

  document.querySelectorAll('.card-wishlist-btn').forEach(btn => {
    btn.setAttribute('data-direct-bound', 'true');
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const product = getProductFromElement(btn);
      toggleWishlist(product, e.clientX, e.clientY);
    });
  });

  // Delegated click on document as fallback for any dynamic/filtered cards
  document.addEventListener('click', (e) => {
    const addCartBtn = e.target.closest('.card-add-cart-btn');
    if (addCartBtn && !addCartBtn.classList.contains('wishlist-move-btn') && !addCartBtn.hasAttribute('data-direct-bound')) {
      e.stopPropagation();
      e.preventDefault();
      const product = getProductFromElement(addCartBtn);
      addToCart(product, e.clientX, e.clientY);
      return;
    }

    const eyeBtn = e.target.closest('.product-arrow-btn, .card-arrow-btn');
    if (eyeBtn && !eyeBtn.hasAttribute('data-direct-bound')) {
      e.stopPropagation();
      e.preventDefault();
      const product = getProductFromElement(eyeBtn);
      addToCart(product, e.clientX, e.clientY);
      return;
    }

    const wishBtn = e.target.closest('.card-wishlist-btn');
    if (wishBtn && !wishBtn.hasAttribute('data-direct-bound')) {
      e.stopPropagation();
      e.preventDefault();
      const product = getProductFromElement(wishBtn);
      toggleWishlist(product, e.clientX, e.clientY);
      return;
    }
  });

  // ==========================================================================
  // MASTERPIECE EDITIONS SLIDER ENGINE (12 CARDS, SEAMLESS INFINITE AUTO-GLIDE)
  // Continuous smooth horizontal movement (Left to Right / Infinite Loop)
  // Hover-to-Pause, Drag/Touch physics, Responsive wrap & Delegated Cart/Wishlist
  // ==========================================================================
  const sliderViewport = document.getElementById('sliderViewport');
  const sliderTrack = document.getElementById('sliderTrack');
  const sliderPrevBtn = document.getElementById('sliderPrevBtn');
  const sliderNextBtn = document.getElementById('sliderNextBtn');
  const sliderProgressBar = document.getElementById('sliderProgressBar');
  const sliderCurrent = document.getElementById('sliderCurrent');

  if (sliderViewport && sliderTrack) {
    const originalCards = Array.from(sliderTrack.querySelectorAll('.curated-card'));
    const totalOriginalCards = originalCards.length || 12;

    // Clone all original cards to enable seamless infinite wrapping
    const clonedCards = [];
    originalCards.forEach((card) => {
      const clone = card.cloneNode(true);
      clone.setAttribute('data-cloned', 'true');
      clone.style.opacity = '1';
      clone.style.transform = 'none';
      sliderTrack.appendChild(clone);
      clonedCards.push(clone);
    });

    // Calculate exact single set width (distance from original Card 1 to cloned Card 1)
    let singleSetWidth = 0;
    function measureTrackDimensions() {
      if (originalCards[0] && clonedCards[0]) {
        singleSetWidth = clonedCards[0].offsetLeft - originalCards[0].offsetLeft;
      }
      if (!singleSetWidth || singleSetWidth <= 0) {
        const cardWidth = originalCards[0] ? originalCards[0].offsetWidth : 360;
        singleSetWidth = (cardWidth + 20) * totalOriginalCards;
      }
    }
    measureTrackDimensions();
    window.addEventListener('resize', measureTrackDimensions);

    // Auto-scroll physics state
    let isHovered = false;
    let isDragging = false;
    let isInteracting = false;
    let interactionTimeout = null;
    let autoScrollRaf = null;
    const autoSpeed = 0.95; // pixels per frame, 60fps luxurious continuous glide

    function pauseTemporarily(durationMs = 3000) {
      isInteracting = true;
      clearTimeout(interactionTimeout);
      interactionTimeout = setTimeout(() => {
        isInteracting = false;
      }, durationMs);
    }

    // Real-time Telemetry (Counter 01 / 12 and Gold Progress Bar)
    function updateSliderTelemetry() {
      if (!singleSetWidth || singleSetWidth <= 0) return;
      const normalizedScroll = ((sliderViewport.scrollLeft % singleSetWidth) + singleSetWidth) % singleSetWidth;
      const progressRatio = normalizedScroll / singleSetWidth;

      // Progress bar percentage
      if (sliderProgressBar) {
        const percent = Math.min(100, Math.max(8.33, progressRatio * 100));
        sliderProgressBar.style.width = `${percent.toFixed(2)}%`;
      }

      // Slide counter (01 to 12)
      if (sliderCurrent) {
        const cardStep = singleSetWidth / totalOriginalCards;
        const activeIndex = Math.min(
          totalOriginalCards,
          Math.max(1, Math.floor((normalizedScroll + cardStep * 0.35) / cardStep) + 1)
        );
        sliderCurrent.textContent = activeIndex < 10 ? `0${activeIndex}` : activeIndex;
      }
    }

    // 60fps Continuous Auto-Glide Engine
    function autoScrollEngine() {
      if (!isHovered && !isDragging && !isInteracting && document.visibilityState !== 'hidden') {
        sliderViewport.scrollLeft += autoSpeed;

        // Seamless wrap when reaching the cloned boundary
        if (singleSetWidth > 0 && sliderViewport.scrollLeft >= singleSetWidth) {
          sliderViewport.scrollLeft -= singleSetWidth;
        }

        updateSliderTelemetry();
      }
      autoScrollRaf = requestAnimationFrame(autoScrollEngine);
    }
    autoScrollRaf = requestAnimationFrame(autoScrollEngine);

    // Pause on mouse hover (so patron can comfortably inspect and click Add to Cart)
    sliderViewport.addEventListener('mouseenter', () => {
      isHovered = true;
    });

    sliderViewport.addEventListener('mouseleave', () => {
      isHovered = false;
    });

    // Next Button Click
    if (sliderNextBtn) {
      sliderNextBtn.addEventListener('click', () => {
        pauseTemporarily(3500);
        const cardStep = originalCards[0] ? (originalCards[0].offsetWidth + 20) : 380;
        sliderViewport.scrollBy({ left: cardStep, behavior: 'smooth' });

        setTimeout(() => {
          if (singleSetWidth > 0 && sliderViewport.scrollLeft >= singleSetWidth) {
            sliderViewport.scrollLeft -= singleSetWidth;
          }
          updateSliderTelemetry();
        }, 450);
      });
    }

    // Prev Button Click
    if (sliderPrevBtn) {
      sliderPrevBtn.addEventListener('click', () => {
        pauseTemporarily(3500);
        const cardStep = originalCards[0] ? (originalCards[0].offsetWidth + 20) : 380;

        // Wrap seamlessly before scrolling back if at the beginning
        if (sliderViewport.scrollLeft < cardStep && singleSetWidth > 0) {
          sliderViewport.scrollLeft += singleSetWidth;
        }

        sliderViewport.scrollBy({ left: -cardStep, behavior: 'smooth' });

        setTimeout(() => {
          if (singleSetWidth > 0 && sliderViewport.scrollLeft >= singleSetWidth) {
            sliderViewport.scrollLeft -= singleSetWidth;
          }
          updateSliderTelemetry();
        }, 450);
      });
    }

    // Drag-to-Scroll Physics (Mouse)
    let dragStartX = 0;
    let dragScrollStart = 0;

    sliderViewport.addEventListener('mousedown', (e) => {
      if (e.button !== 0 || e.target.closest('button, a')) return;
      isDragging = true;
      pauseTemporarily(2000);
      dragStartX = e.pageX - sliderViewport.offsetLeft;
      dragScrollStart = sliderViewport.scrollLeft;
    });

    window.addEventListener('mouseup', () => {
      if (isDragging) {
        isDragging = false;
        pauseTemporarily(2000);
      }
    });

    sliderViewport.addEventListener('mouseleave', () => {
      if (isDragging) {
        isDragging = false;
        pauseTemporarily(2000);
      }
    });

    sliderViewport.addEventListener('mousemove', (e) => {
      if (!isDragging) return;
      e.preventDefault();
      const x = e.pageX - sliderViewport.offsetLeft;
      const walk = (x - dragStartX) * 1.4;
      sliderViewport.scrollLeft = dragScrollStart - walk;

      if (singleSetWidth > 0) {
        if (sliderViewport.scrollLeft >= singleSetWidth) {
          sliderViewport.scrollLeft -= singleSetWidth;
          dragScrollStart -= singleSetWidth;
        } else if (sliderViewport.scrollLeft <= 0) {
          sliderViewport.scrollLeft += singleSetWidth;
          dragScrollStart += singleSetWidth;
        }
      }
      updateSliderTelemetry();
    });

    // Touch Support for Mobile & Tablet Devices
    sliderViewport.addEventListener('touchstart', (e) => {
      if (e.target.closest('button, a')) return;
      pauseTemporarily(4000);
    }, { passive: true });

    sliderViewport.addEventListener('touchend', () => {
      pauseTemporarily(2500);
      setTimeout(() => {
        if (singleSetWidth > 0 && sliderViewport.scrollLeft >= singleSetWidth) {
          sliderViewport.scrollLeft -= singleSetWidth;
        }
        updateSliderTelemetry();
      }, 300);
    }, { passive: true });

    // Delegated Clicks on Track for Add-to-Cart, Wishlist & Specimen Details (Supports both Original & Cloned Cards)
    sliderTrack.addEventListener('click', (e) => {
      const addCartBtn = e.target.closest('.card-add-cart-btn');
      if (addCartBtn) {
        e.stopPropagation();
        e.preventDefault();
        const product = getProductFromElement(addCartBtn);
        addToCart(product, e.clientX, e.clientY);
        return;
      }

      const arrowBtn = e.target.closest('.product-arrow-btn');
      if (arrowBtn) {
        e.stopPropagation();
        e.preventDefault();
        const product = getProductFromElement(arrowBtn);
        addToCart(product, e.clientX, e.clientY);
        return;
      }

      const wishBtn = e.target.closest('.card-wishlist-btn');
      if (wishBtn) {
        e.stopPropagation();
        e.preventDefault();
        const product = getProductFromElement(wishBtn);
        toggleWishlist(product, e.clientX, e.clientY);
        return;
      }
    });

    // Passive scroll listener for telemetry sync
    sliderViewport.addEventListener('scroll', updateSliderTelemetry, { passive: true });

    // Initial telemetry calibration
    updateSliderTelemetry();
  }

  // --- Left-to-Right GSAP Entrance Animation on Masterpiece Editions ---
  if (window.gsap && window.ScrollTrigger) {
    gsap.registerPlugin(ScrollTrigger);

    gsap.from('.curated-card:not([data-cloned="true"])', {
      scrollTrigger: {
        trigger: '#masterpiece-editions',
        start: 'top 80%',
        once: true
      },
      x: -60,
      opacity: 0,
      stagger: 0.06,
      duration: 0.9,
      ease: 'power3.out',
      clearProps: 'transform,opacity'
    });
  } else {
    // Fallback using IntersectionObserver
    const curatedObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const originalCardsList = document.querySelectorAll('.curated-card:not([data-cloned="true"])');
          originalCardsList.forEach((card, i) => {
            setTimeout(() => {
              card.classList.add('card-enter-ltr', 'revealed');
            }, i * 90);
          });
          curatedObserver.disconnect();
        }
      });
    }, { threshold: 0.15 });

    const sliderBlock = document.getElementById('masterpiece-editions');
    if (sliderBlock) curatedObserver.observe(sliderBlock);
  }

  // (Custom luxury cursor removed per user preference - standard responsive cursor restored)

  // ==========================================================================
  // FULL-SCREEN SCROLL IMAGE TRANSITION ENGINE (B&W TO COLOR BIDIRECTIONAL)
  // Replicates the immersive scroll-linked greyscale-to-color transition
  // using sec4.webp with flawless 60fps/120fps interpolation & easing.
  // ==========================================================================
  const visionSection = document.getElementById('vision');
  const transitionImg = document.getElementById('transitionImg');
  const filterStateValue = document.getElementById('filterStateValue');
  const spectrumPulse = document.getElementById('spectrumPulse');
  const transitionContent = document.getElementById('transitionContent');

  let lastScrollY = window.scrollY || window.pageYOffset;
  let scrollDirection = 'down';

  function updateTransitionSection() {
    if (!visionSection || !transitionImg) return;

    const currentScrollY = window.scrollY || window.pageYOffset;
    scrollDirection = currentScrollY >= lastScrollY ? 'down' : 'up';
    lastScrollY = currentScrollY;

    const rect = visionSection.getBoundingClientRect();
    const windowH = window.innerHeight;

    // Viewport visibility check (with generous buffer)
    if (rect.bottom < -80 || rect.top > windowH + 80) {
      // Off-screen: enforce 100% black and white state
      transitionImg.classList.remove('is-color');
      transitionImg.style.filter = 'grayscale(100%) contrast(1.15) brightness(0.75)';
      transitionImg.style.transform = 'scale(1.08)';
      if (filterStateValue) filterStateValue.textContent = 'MONOCHROME 100%';
      if (spectrumPulse) spectrumPulse.classList.remove('active');
      return;
    }

    // Measure alignment of the section center relative to viewport center
    const sectionCenterY = rect.top + rect.height / 2;
    const viewportCenterY = windowH / 2;
    const distanceFromCenter = Math.abs(sectionCenterY - viewportCenterY);

    // Active transition zone: within 65% of viewport height
    const maxTransitionRange = windowH * 0.65;
    
    // Normalized progress: 1 = dead center in viewport, 0 = at boundary or beyond
    let centerFactor = 1 - (distanceFromCenter / maxTransitionRange);
    centerFactor = Math.max(0, Math.min(1, centerFactor));

    // Smooth cubic easing for fluid, non-linear acceleration and deceleration
    const easedFactor = centerFactor < 0.5 
      ? 2 * centerFactor * centerFactor 
      : 1 - Math.pow(-2 * centerFactor + 2, 2) / 2;

    // Interpolated values
    const grayscalePercent = Math.round((1 - easedFactor) * 100);
    const scaleFactor = (1.08 - (easedFactor * 0.08)).toFixed(3);
    const contrastFactor = (1.15 - (easedFactor * 0.11)).toFixed(2);
    const brightnessFactor = (0.75 + (easedFactor * 0.23)).toFixed(2);
    const saturateFactor = Math.round(easedFactor * 115);

    // Apply continuous butter-smooth CSS filter and scale
    transitionImg.style.filter = `grayscale(${grayscalePercent}%) contrast(${contrastFactor}) brightness(${brightnessFactor}) saturate(${saturateFactor}%)`;
    transitionImg.style.transform = `scale(${scaleFactor})`;

    // Toggle active state classes & live UI telemetry
    if (easedFactor > 0.35) {
      transitionImg.classList.add('is-color');
      if (spectrumPulse) spectrumPulse.classList.add('active');
      if (filterStateValue) {
        if (easedFactor > 0.85) {
          filterStateValue.textContent = 'CHROMATIC SPECTRUM 100%';
          filterStateValue.style.color = '#e5c583';
        } else {
          filterStateValue.textContent = `AWAKENING ${Math.round(easedFactor * 100)}%`;
          filterStateValue.style.color = '#ffffff';
        }
      }
    } else {
      transitionImg.classList.remove('is-color');
      if (spectrumPulse) spectrumPulse.classList.remove('active');
      if (filterStateValue) {
        filterStateValue.textContent = `MONOCHROME ${grayscalePercent}%`;
        filterStateValue.style.color = 'rgba(255, 255, 255, 0.85)';
      }
    }

    // Parallax depth shift on overlay typography
    if (transitionContent) {
      const contentOffset = (sectionCenterY - viewportCenterY) * 0.06;
      transitionContent.style.transform = `translateX(-50%) translateY(${contentOffset}px)`;
    }
  }

  // IntersectionObserver as a supplementary trigger for fast scroll swipes
  if (visionSection && 'IntersectionObserver' in window) {
    const visionObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          updateTransitionSection();
        } else {
          if (transitionImg) {
            transitionImg.classList.remove('is-color');
            transitionImg.style.filter = 'grayscale(100%) contrast(1.15) brightness(0.75)';
            transitionImg.style.transform = 'scale(1.08)';
          }
          if (filterStateValue) filterStateValue.textContent = 'MONOCHROME 100%';
          if (spectrumPulse) spectrumPulse.classList.remove('active');
        }
      });
    }, { threshold: [0, 0.15, 0.3, 0.5, 0.7, 0.85, 1.0] });

    visionObserver.observe(visionSection);
  }

  // ==========================================================================
  // HAUTE ATELIER & CEREMONIAL HIGH PAVILION CONTROLLER
  // Dual 4K Video HUD: Play/Pause, Audio Mute/Unmute, Realtime Timeline Tracks
  // GSAP ScrollTrigger Word Staggers & Cinematic Parallax
  // ==========================================================================
  function setupPavilionVideo(videoId, playBtnId, soundBtnId, progressId) {
    const video = document.getElementById(videoId);
    const playBtn = document.getElementById(playBtnId);
    const soundBtn = document.getElementById(soundBtnId);
    const progress = document.getElementById(progressId);

    if (!video) return;

    // Play / Pause Toggle
    if (playBtn) {
      playBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const icon = playBtn.querySelector('i');
        if (video.paused) {
          video.play().then(() => {
            if (icon) icon.className = 'fa-solid fa-pause';
            playBtn.setAttribute('aria-label', 'Pause Video');
          }).catch(err => console.log('Video play error:', err));
        } else {
          video.pause();
          if (icon) icon.className = 'fa-solid fa-play';
          playBtn.setAttribute('aria-label', 'Play Video');
        }
      });

      video.addEventListener('play', () => {
        const icon = playBtn.querySelector('i');
        if (icon) icon.className = 'fa-solid fa-pause';
        playBtn.setAttribute('aria-label', 'Pause Video');
      });

      video.addEventListener('pause', () => {
        const icon = playBtn.querySelector('i');
        if (icon) icon.className = 'fa-solid fa-play';
        playBtn.setAttribute('aria-label', 'Play Video');
      });
    }

    // Sound Mute / Unmute Toggle
    if (soundBtn) {
      soundBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const icon = soundBtn.querySelector('i');
        if (video.muted) {
          video.muted = false;
          if (icon) icon.className = 'fa-solid fa-volume-high';
          soundBtn.setAttribute('aria-label', 'Mute Audio');
        } else {
          video.muted = true;
          if (icon) icon.className = 'fa-solid fa-volume-xmark';
          soundBtn.setAttribute('aria-label', 'Unmute Audio');
        }
      });
    }

    // Realtime Progress Track
    if (progress) {
      video.addEventListener('timeupdate', () => {
        if (video.duration) {
          const pct = (video.currentTime / video.duration) * 100;
          progress.style.width = `${pct}%`;
        }
      });
    }
  }

  // Initialize both video HUDs
  setupPavilionVideo('pavilionVideoCraft', 'craftPlayBtn', 'craftSoundBtn', 'craftProgress');
  setupPavilionVideo('pavilionVideoCeremony', 'ceremonyPlayBtn', 'ceremonySoundBtn', 'ceremonyProgress');

  // GSAP & ScrollTrigger Animations for Pavilion Section
  if (window.gsap && window.ScrollTrigger) {
    gsap.registerPlugin(ScrollTrigger);

    // Grand Header Word Stagger Reveal
    gsap.from('.pavilion-main-title .title-word', {
      scrollTrigger: {
        trigger: '.pavilion-header',
        start: 'top 82%',
        once: true
      },
      y: 45,
      opacity: 0,
      stagger: 0.1,
      duration: 1.0,
      ease: 'power3.out'
    });

    gsap.from('.pavilion-eyebrow, .pavilion-title-line, .pavilion-main-subtitle', {
      scrollTrigger: {
        trigger: '.pavilion-header',
        start: 'top 80%',
        once: true
      },
      y: 25,
      opacity: 0,
      stagger: 0.12,
      duration: 0.9,
      ease: 'power3.out'
    });

    // Row 1 (Craftsmanship): Video slides in from left, Editorial from right
    gsap.from('.row-craft .pavilion-video-wrapper', {
      scrollTrigger: {
        trigger: '.row-craft',
        start: 'top 75%',
        once: true
      },
      x: -50,
      opacity: 0,
      duration: 1.1,
      ease: 'power3.out'
    });

    gsap.from('.row-craft .pavilion-editorial-content', {
      scrollTrigger: {
        trigger: '.row-craft',
        start: 'top 75%',
        once: true
      },
      x: 50,
      opacity: 0,
      duration: 1.1,
      ease: 'power3.out'
    });

    // Row 2 (Ceremony): Editorial slides in from left, Video from right
    gsap.from('.row-ceremony .pavilion-editorial-content', {
      scrollTrigger: {
        trigger: '.row-ceremony',
        start: 'top 75%',
        once: true
      },
      x: -50,
      opacity: 0,
      duration: 1.1,
      ease: 'power3.out'
    });

    gsap.from('.row-ceremony .pavilion-video-wrapper', {
      scrollTrigger: {
        trigger: '.row-ceremony',
        start: 'top 75%',
        once: true
      },
      x: 50,
      opacity: 0,
      duration: 1.1,
      ease: 'power3.out'
    });

    // Subtle Viewport Parallax Scrub on Videos
    gsap.to('#pavilionVideoCraft', {
      scrollTrigger: {
        trigger: '.row-craft',
        start: 'top bottom',
        end: 'bottom top',
        scrub: 1
      },
      y: -30,
      ease: 'none'
    });

    gsap.to('#pavilionVideoCeremony', {
      scrollTrigger: {
        trigger: '.row-ceremony',
        start: 'top bottom',
        end: 'bottom top',
        scrub: 1
      },
      y: -30,
      ease: 'none'
    });
  }
  // ==========================================================================
  // OUR CLIENTS: VIDEO PLAY/PAUSE CONTROLLER (MATCHING DEMO SCREENSHOT)
  // ==========================================================================
  const clientsVideo = document.getElementById('clientsShowcaseVideo');
  const videoPlayToggle = document.getElementById('videoPlayToggle');
  const videoPlayIcon = document.getElementById('videoPlayIcon');

  if (clientsVideo && videoPlayToggle && videoPlayIcon) {
    videoPlayToggle.addEventListener('click', (e) => {
      e.stopPropagation();
      if (clientsVideo.paused) {
        clientsVideo.play().then(() => {
          videoPlayIcon.className = 'fa-solid fa-pause';
          videoPlayToggle.setAttribute('aria-label', 'Pause Video');
        }).catch(err => console.log('Video play error:', err));
      } else {
        clientsVideo.pause();
        videoPlayIcon.className = 'fa-solid fa-play';
        videoPlayToggle.setAttribute('aria-label', 'Play Video');
      }
    });

    clientsVideo.addEventListener('play', () => {
      videoPlayIcon.className = 'fa-solid fa-pause';
      videoPlayToggle.setAttribute('aria-label', 'Pause Video');
    });

    clientsVideo.addEventListener('pause', () => {
      videoPlayIcon.className = 'fa-solid fa-play';
      videoPlayToggle.setAttribute('aria-label', 'Play Video');
    });
  }

  // ==========================================================================
  // TRUSTED BY MANY, ADORED BY ALL: GSAP SCROLLTRIGGER & MARQUEE CONTROLS
  // ==========================================================================
  if (window.gsap && window.ScrollTrigger) {
    gsap.registerPlugin(ScrollTrigger);

    const trustSection = document.getElementById('trust-legacy');
    if (trustSection) {
      // Word-by-word staggered upward reveal for Trust heading
      const trustWords = trustSection.querySelectorAll('.trust-title .title-word');
      if (trustWords.length > 0) {
        gsap.from(trustWords, {
          scrollTrigger: {
            trigger: trustSection,
            start: 'top 80%',
            toggleActions: 'play none none none'
          },
          y: 45,
          opacity: 0,
          duration: 1,
          stagger: 0.08,
          ease: 'power3.out'
        });
      }

      // Eyebrow, subtitle, and trust metric pillars reveal
      const trustMetaElements = trustSection.querySelectorAll('.trust-eyebrow, .trust-subtitle, .trust-pillars-row');
      if (trustMetaElements.length > 0) {
        gsap.from(trustMetaElements, {
          scrollTrigger: {
            trigger: trustSection,
            start: 'top 78%',
            toggleActions: 'play none none none'
          },
          y: 30,
          opacity: 0,
          duration: 0.9,
          stagger: 0.16,
          ease: 'power2.out'
        });
      }

      // Smooth entrance for partner logos marquee viewport
      const trustMarquee = trustSection.querySelector('.trust-marquee-viewport');
      if (trustMarquee) {
        gsap.from(trustMarquee, {
          scrollTrigger: {
            trigger: trustSection,
            start: 'top 72%',
            toggleActions: 'play none none none'
          },
          opacity: 0,
          y: 35,
          duration: 1.1,
          ease: 'power2.out'
        });
      }

      // Ambient glow subtle parallax drift
      const trustGlows = trustSection.querySelectorAll('.trust-ambient-glow');
      if (trustGlows.length > 0) {
        gsap.to(trustGlows, {
          scrollTrigger: {
            trigger: trustSection,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 1.2
          },
          y: -40,
          ease: 'none'
        });
      }
    }
  }

  // Interactive Touch and Pointer Pause / Resume for Trust Marquee
  const trustMarqueeViewport = document.getElementById('trustMarqueeViewport');
  const trustMarqueeTrack = document.getElementById('trustMarqueeTrack');
  if (trustMarqueeViewport && trustMarqueeTrack) {
    trustMarqueeViewport.addEventListener('touchstart', () => {
      trustMarqueeTrack.style.animationPlayState = 'paused';
    }, { passive: true });

    trustMarqueeViewport.addEventListener('touchend', () => {
      trustMarqueeTrack.style.animationPlayState = 'running';
    }, { passive: true });
  }

  // Subtle 3D tilt & magnetic response on partner logo cards
  const partnerCards = document.querySelectorAll('.partner-logo-card');
  partnerCards.forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;
      card.style.transform = `translateY(-6px) scale(1.04) rotateX(${-y * 0.08}deg) rotateY(${x * 0.08}deg)`;
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });

  // ==========================================================================
  // 12. LUXURY CLIENT LOGIN & CONCIERGE CONTACT MODAL CONTROLLERS
  // ==========================================================================
  const loginModalOverlay = document.getElementById('loginModalOverlay');
  const contactModalOverlay = document.getElementById('contactModalOverlay');
  const navLoginBtn = document.getElementById('navLoginBtn');
  const navContactLink = document.getElementById('navContactLink');
  const closeLoginBtn = document.getElementById('closeLoginBtn');
  const closeContactBtn = document.getElementById('closeContactBtn');
  const registerModalLink = document.getElementById('registerModalLink');
  const loginForm = document.getElementById('loginForm');
  const contactForm = document.getElementById('contactForm');

  function openLoginModal() {
    if (contactModalOverlay) contactModalOverlay.classList.remove('active');
    if (loginModalOverlay) {
      loginModalOverlay.classList.add('active');
      loginModalOverlay.setAttribute('aria-hidden', 'false');
      const emailInput = document.getElementById('loginEmail');
      if (emailInput) setTimeout(() => emailInput.focus(), 100);
    }
  }

  function closeLoginModal() {
    if (loginModalOverlay) {
      loginModalOverlay.classList.remove('active');
      loginModalOverlay.setAttribute('aria-hidden', 'true');
    }
  }

  function openContactModal() {
    if (loginModalOverlay) loginModalOverlay.classList.remove('active');
    if (contactModalOverlay) {
      contactModalOverlay.classList.add('active');
      contactModalOverlay.setAttribute('aria-hidden', 'false');
      const nameInput = document.getElementById('contactName');
      if (nameInput) setTimeout(() => nameInput.focus(), 100);
    }
  }

  function closeContactModal() {
    if (contactModalOverlay) {
      contactModalOverlay.classList.remove('active');
      contactModalOverlay.setAttribute('aria-hidden', 'true');
    }
  }

  // navLoginBtn is an <a> tag linking to login.html; only intercept if it is not a direct link
  if (navLoginBtn && navLoginBtn.tagName !== 'A') {
    navLoginBtn.addEventListener('click', (e) => {
      e.preventDefault();
      openLoginModal();
    });
  }

  if (closeLoginBtn) {
    closeLoginBtn.addEventListener('click', closeLoginModal);
  }

  // navContactLink navigates naturally to contact.html

  if (closeContactBtn) {
    closeContactBtn.addEventListener('click', closeContactModal);
  }

  if (registerModalLink) {
    registerModalLink.addEventListener('click', (e) => {
      e.preventDefault();
      closeLoginModal();
      openContactModal();
    });
  }

  // Close modals when clicking on background overlay
  if (loginModalOverlay) {
    loginModalOverlay.addEventListener('click', (e) => {
      if (e.target === loginModalOverlay) closeLoginModal();
    });
  }

  if (contactModalOverlay) {
    contactModalOverlay.addEventListener('click', (e) => {
      if (e.target === contactModalOverlay) closeContactModal();
    });
  }

  // Escape key closes open modals
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeLoginModal();
      closeContactModal();
    }
  });

  // Client login form submission feedback
  if (loginForm) {
    loginForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const submitBtn = document.getElementById('loginSubmitBtn');
      if (submitBtn) {
        submitBtn.innerHTML = '<span>Verifying Credentials...</span> <i class="fa-solid fa-spinner fa-spin"></i>';
        setTimeout(() => {
          submitBtn.innerHTML = '<span>Vault Access Granted ✓</span>';
          submitBtn.style.background = 'linear-gradient(135deg, #a8e063 0%, #56ab2f 100%)';
          submitBtn.style.color = '#ffffff';
          if (navLoginBtn) {
            navLoginBtn.innerHTML = '<i class="fa-solid fa-user-check" style="color: #e5c583;"></i> <span>Vault</span>';
          }
          setTimeout(() => {
            closeLoginModal();
            submitBtn.innerHTML = '<span>Enter Private Vault</span> <i class="fa-solid fa-lock"></i>';
            submitBtn.style.background = '';
            submitBtn.style.color = '';
          }, 1100);
        }, 900);
      }
    });
  }

  // Contact appointment form submission feedback
  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const submitBtn = document.getElementById('contactSubmitBtn');
      if (submitBtn) {
        submitBtn.innerHTML = '<span>Transmitting Request...</span> <i class="fa-solid fa-spinner fa-spin"></i>';
        setTimeout(() => {
          submitBtn.innerHTML = '<span>Appointment Request Sent ✓</span>';
          submitBtn.style.background = 'linear-gradient(135deg, #a8e063 0%, #56ab2f 100%)';
          submitBtn.style.color = '#ffffff';
          setTimeout(() => {
            closeContactModal();
            submitBtn.innerHTML = '<span>Request Atelier Appointment</span> <i class="fa-regular fa-calendar-check"></i>';
            submitBtn.style.background = '';
            submitBtn.style.color = '';
            contactForm.reset();
          }, 1400);
        }, 900);
      }
    });
  }

  // --- Footer VIP Salon Newsletter Subscription ---
  const footerNewsletterForm = document.getElementById('footerNewsletterForm');
  const newsletterEmail = document.getElementById('newsletterEmail');
  const newsletterFeedback = document.getElementById('newsletterFeedback');

  if (footerNewsletterForm && newsletterEmail) {
    // Clear validation error when user begins typing
    newsletterEmail.addEventListener('input', () => {
      if (newsletterFeedback) {
        newsletterFeedback.innerHTML = '';
        newsletterFeedback.style.display = 'none';
      }
      newsletterEmail.style.borderColor = '';
      newsletterEmail.style.boxShadow = '';
    });

    footerNewsletterForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const email = newsletterEmail.value.trim();
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

      if (!email || !emailRegex.test(email)) {
        if (newsletterFeedback) {
          newsletterFeedback.style.color = '#ff4d4f';
          newsletterFeedback.style.fontSize = '0.84rem';
          newsletterFeedback.style.marginTop = '8px';
          newsletterFeedback.style.display = 'block';
          newsletterFeedback.style.fontWeight = '500';
          newsletterFeedback.innerHTML = '<i class="fa-solid fa-circle-exclamation"></i> Please fill the fields';
        }
        newsletterEmail.style.borderColor = '#ff4d4f';
        newsletterEmail.style.boxShadow = '0 0 10px rgba(255, 77, 79, 0.3)';
        newsletterEmail.focus();
        return;
      }

      // Valid email provided -> redirect to 404.html
      if (newsletterFeedback) {
        newsletterFeedback.style.color = '#52c41a';
        newsletterFeedback.style.fontSize = '0.88rem';
        newsletterFeedback.style.marginTop = '8px';
        newsletterFeedback.style.display = 'block';
        newsletterFeedback.style.fontWeight = '500';
        newsletterFeedback.innerHTML = '<i class="fa-solid fa-circle-check"></i> Thank you for subscribing to Maison Stackly Salon Letters ✦';
      }
      newsletterEmail.value = '';
      setTimeout(() => {
        window.location.href = '404.html';
      }, 700);
    });
  }

  // Native link navigation active across all CTA, gallery, and footer links

  // Footer & Quick Links Contact & Login Modal Triggers
  document.querySelectorAll('a[href="#contactModal"]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      openContactModal();
    });
  });

  document.querySelectorAll('a[href="#loginModal"]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      openLoginModal();
    });
  });

  // Footer Back To Top Smooth Scroll
  const footerBackToTop = document.getElementById('footerBackToTop');
  if (footerBackToTop) {
    footerBackToTop.addEventListener('click', (e) => {
      e.preventDefault();
      window.scrollTo({
        top: 0,
        behavior: 'smooth'
      });
    });
  }

  // ==========================================================================
  // MAISON STACKLY LUXURY FOOTER: GSAP SCROLLTRIGGER & ENTRANCE TIMELINE
  // ==========================================================================
  if (window.gsap && window.ScrollTrigger) {
    gsap.registerPlugin(ScrollTrigger);

    const footerSection = document.getElementById('footer');
    if (footerSection) {
      // Baseline guarantee: immediately ensure all footer elements are 100% visible
      const allFooterItems = footerSection.querySelectorAll(
        '#footerNewsletter, .footer-gallery-card, .footer-col, .trust-pill, .footer-bottom-bar, .trust-pill-sep'
      );
      allFooterItems.forEach(function (el) {
        el.style.visibility = 'visible';
        el.style.opacity = '1';
      });

      if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
        // 1. VIP Newsletter Banner
        gsap.fromTo(
          '#footerNewsletter',
          { y: 30, opacity: 0.45 },
          {
            scrollTrigger: {
              trigger: '#footerNewsletter',
              start: 'top 95%',
              toggleActions: 'play none none none'
            },
            y: 0,
            opacity: 1,
            duration: 0.85,
            ease: 'power3.out',
            clearProps: 'transform,opacity'
          }
        );

        // 2. Atelier Visual Gallery Stagger Reveal
        const galleryCards = footerSection.querySelectorAll('.footer-gallery-card');
        if (galleryCards.length > 0) {
          gsap.fromTo(
            galleryCards,
            { y: 30, opacity: 0.45, scale: 0.97 },
            {
              scrollTrigger: {
                trigger: '#footerGallery',
                start: 'top 95%',
                toggleActions: 'play none none none'
              },
              y: 0,
              opacity: 1,
              scale: 1,
              stagger: 0.08,
              duration: 0.85,
              ease: 'power3.out',
              clearProps: 'transform,opacity,scale'
            }
          );
        }

        // 3. 4-Column Directory Stagger Reveal
        const footerCols = footerSection.querySelectorAll('.footer-col');
        if (footerCols.length > 0) {
          gsap.fromTo(
            footerCols,
            { y: 30, opacity: 0.45 },
            {
              scrollTrigger: {
                trigger: '.footer-columns-grid',
                start: 'top 95%',
                toggleActions: 'play none none none'
              },
              y: 0,
              opacity: 1,
              stagger: 0.1,
              duration: 0.85,
              ease: 'power3.out',
              clearProps: 'transform,opacity'
            }
          );
        }

        // 4. Trust Assurance Badges Stagger Reveal
        const trustPills = footerSection.querySelectorAll('.footer-trust-pills-bar .trust-pill');
        if (trustPills.length > 0) {
          gsap.fromTo(
            trustPills,
            { y: 20, opacity: 0.5 },
            {
              scrollTrigger: {
                trigger: '.footer-trust-pills-bar',
                start: 'top 98%',
                toggleActions: 'play none none none'
              },
              y: 0,
              opacity: 1,
              stagger: 0.08,
              duration: 0.75,
              ease: 'power2.out',
              clearProps: 'transform,opacity'
            }
          );
        }
      }

      // Universal safety cleanup: guarantee 100% visibility for all elements
      const ensureFooterVisibility = function () {
        allFooterItems.forEach(function (el) {
          el.style.opacity = '1';
          el.style.visibility = 'visible';
        });
      };
      setTimeout(ensureFooterVisibility, 800);
      setTimeout(ensureFooterVisibility, 2000);
    }
  }

  // --- Brand Logo Navigation: Click to Scroll to Top, Redirect & Reload ---
  const brandLogoLinks = document.querySelectorAll('#headerLogoLink, #footerLogoLink, #mobileDrawerLogoLink, .brand-logo, .footer-brand-logo');
  brandLogoLinks.forEach(function (logoLink) {
    logoLink.addEventListener('click', function (e) {
      e.preventDefault();
      // Instantly scroll window to top
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
      
      // Determine if we are already on index.html
      const currentPath = window.location.pathname;
      const isIndex = currentPath.endsWith('index.html') || currentPath.endsWith('/') || currentPath === '';
      
      if (isIndex) {
        // Strip any hash anchor like #navbar or #specimens
        if (window.location.hash) {
          history.replaceState(null, '', currentPath);
        }
        // Smoothly reload the fresh index page
        window.location.reload();
      } else {
        // Redirect to index.html
        window.location.href = 'index.html';
      }
    });
  });

  // --- Initial Setup & Telemetry Boot ---
  calculateDistances();
  updateScrollProgress();
  updateTransitionSection();
  requestAnimationFrame(renderLoop);

  // Refresh ScrollTrigger when images, fonts, and assets finish loading
  window.addEventListener('load', function () {
    if (typeof ScrollTrigger !== 'undefined') {
      ScrollTrigger.refresh();
    }
  });
  setTimeout(function () {
    if (typeof ScrollTrigger !== 'undefined') {
      ScrollTrigger.refresh();
    }
  }, 1000);
});
