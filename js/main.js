(function () {
  const $ = (id) => document.getElementById(id);
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(pointer: fine)').matches;

  // Current footer year
  const yearEl = $('y');
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  const projects = window.PORTFOLIO_PROJECTS || [];
  const timelineItems = window.PORTFOLIO_TIMELINE || [];

  const header = $('site-header');
  const hero = $('hero');
  const progressBar = $('scroll-progress');
  const track = $('track');
  const reel = $('reel');
  const reelSection = $('reel-section');
  const reelStage = $('reel-stage');
  const pauseBtn = $('pause');
  const grid = $('grid');
  const filters = $('filters');
  const timelineList = $('time');
  const dialog = $('d');
  const dialogMedia = $('dmedia');
  const dialogCat = $('dcat');
  const dialogTitle = $('dt');
  const dialogBody = $('db');
  const dialogPrev = $('dprev');
  const dialogNext = $('dnext');
  const dialogNav = $('dnav');
  const introTrigger = $('intro-video-trigger');
  const copyBtn = $('copy-email');
  const form = $('form');

  let lastTrigger = null;
  let currentProjectIndex = -1;
  let lenis = null;

  // =========================================================================
  // Lightbox Dialog (Video with download protection + Prev/Next navigation)
  // =========================================================================
  function renderDialogProject(index) {
    if (!dialog || !projects.length) return;
    currentProjectIndex = (index + projects.length) % projects.length;
    const project = projects[currentProjectIndex];

    const oldVid = dialogMedia.querySelector('video');
    if (oldVid) {
      oldVid.pause();
      oldVid.removeAttribute('src');
      oldVid.load();
    }

    dialogMedia.innerHTML = '';
    dialogCat.textContent =
      project.categoryLabel ||
      (project.type === 'video' ? project.category + ' / Video' : project.category);
    dialogTitle.textContent = project.title;
    if (project.summaryHtml) {
      dialogBody.innerHTML = project.summaryHtml;
    } else {
      dialogBody.textContent = project.summary;
    }
    if (dialogNav) {
      dialogNav.hidden = false;
    }

    if (project.type === 'video' && project.video) {
      const video = document.createElement('video');
      video.src = project.video;
      video.poster = project.poster || '';
      video.controls = true;
      video.setAttribute('controlsList', 'nodownload');
      video.disablePictureInPicture = true;
      video.playsInline = true;
      video.preload = 'metadata';
      video.addEventListener('contextmenu', (e) => e.preventDefault());
      dialogMedia.appendChild(video);
    } else if (project.image || project.poster) {
      const img = document.createElement('img');
      img.src = project.image || project.poster;
      img.alt = project.title;
      img.addEventListener('contextmenu', (e) => e.preventDefault());
      dialogMedia.appendChild(img);
    }
  }

  function openProjectDialog(project, triggerEl) {
    if (!dialog) return;
    lastTrigger = triggerEl || document.activeElement;
    const idx = projects.findIndex((p) => p.id === project.id);
    renderDialogProject(idx >= 0 ? idx : 0);
    if (lenis) lenis.stop();
    dialog.showModal();
  }

  function openStandaloneVideo(item, triggerEl) {
    if (!dialog) return;
    lastTrigger = triggerEl || document.activeElement;
    currentProjectIndex = -1;

    const oldVid = dialogMedia.querySelector('video');
    if (oldVid) {
      oldVid.pause();
      oldVid.removeAttribute('src');
      oldVid.load();
    }

    dialogMedia.innerHTML = '';
    dialogCat.textContent = item.category;
    dialogTitle.textContent = item.title;
    dialogBody.textContent = item.summary;
    if (dialogNav) {
      dialogNav.hidden = true;
    }

    const video = document.createElement('video');
    video.src = item.video;
    video.poster = item.poster || '';
    video.controls = true;
    video.setAttribute('controlsList', 'nodownload');
    video.disablePictureInPicture = true;
    video.playsInline = true;
    video.preload = 'metadata';
    video.addEventListener('contextmenu', (e) => e.preventDefault());
    dialogMedia.appendChild(video);

    if (lenis) lenis.stop();
    dialog.showModal();
    video.play().catch(() => {});
  }

  if (introTrigger) {
    introTrigger.addEventListener('click', () => {
      openStandaloneVideo(
        {
          title: 'Gilbert John Meñoza: Video Introduction',
          category: 'Video Introduction',
          video: 'assets/work/gjdmenoza-intro-final.mp4',
          poster: 'assets/work/gjdmenoza-intro-thumb.webp',
          summary:
            'A concise 85 second walkthrough of my video editing, motion graphics, live production, and web design workflow.'
        },
        introTrigger
      );
    });
  }

  if (dialog) {
    dialog.addEventListener('close', () => {
      const vid = dialogMedia.querySelector('video');
      if (vid) {
        vid.pause();
        vid.removeAttribute('src');
        vid.load();
      }
      dialogMedia.innerHTML = '';
      if (lenis) lenis.start();
      if (lastTrigger && typeof lastTrigger.focus === 'function') {
        lastTrigger.focus();
      }
    });

    dialog.addEventListener('click', (e) => {
      if (e.target === dialog) {
        dialog.close();
      }
    });

    if (dialogPrev) {
      dialogPrev.addEventListener('click', () => renderDialogProject(currentProjectIndex - 1));
    }
    if (dialogNext) {
      dialogNext.addEventListener('click', () => renderDialogProject(currentProjectIndex + 1));
    }
  }

  // =========================================================================
  // Hero Moving Reel (In-view playback, touch swipe, cursor-reactive 3D)
  // =========================================================================
  if (track && reel && projects.length) {
    const reelProjects = projects.filter((p) => p.inReel);
    const passes = reduceMotion ? 1 : 2;
    const reelVideos = [];

    for (let k = 0; k < passes; k++) {
      reelProjects.forEach((p) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'reel-item';
        btn.style.width = (p.reelWidth || 220) + 'px';
        btn.setAttribute('aria-label', 'Open ' + p.title);
        if (k > 0) {
          btn.setAttribute('aria-hidden', 'true');
          btn.tabIndex = -1;
        }

        if (p.preview) {
          const v = document.createElement('video');
          v.src = p.preview;
          v.poster = p.poster || '';
          v.muted = true;
          v.loop = true;
          v.playsInline = true;
          v.preload = 'metadata';
          v.setAttribute('controlsList', 'nodownload');
          v.disablePictureInPicture = true;
          v.setAttribute('aria-hidden', 'true');
          v.addEventListener('contextmenu', (e) => e.preventDefault());
          btn.appendChild(v);
          reelVideos.push(v);
        } else {
          const img = document.createElement('img');
          img.src = p.poster;
          img.alt = k === 0 ? p.title : '';
          img.loading = 'lazy';
          btn.appendChild(img);
        }

        btn.addEventListener('click', () => openProjectDialog(p, btn));
        track.appendChild(btn);
      });
    }

    if (reduceMotion) {
      reel.classList.add('is-manual');
      if (pauseBtn) pauseBtn.hidden = true;
    }

    let reelInView = true;
    function syncReelVideos() {
      const isPaused = reel.classList.contains('paused') || reduceMotion;
      reelVideos.forEach((v) => {
        if (reelInView && !isPaused) {
          v.play().catch(() => {});
        } else {
          v.pause();
        }
      });
    }

    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(
        (entries) => {
          reelInView = entries[0].isIntersecting;
          syncReelVideos();
        },
        { threshold: 0.05 }
      );
      io.observe(reel);
    }

    if (pauseBtn && !reducedOrHidden(pauseBtn)) {
      pauseBtn.addEventListener('click', () => {
        const on = reel.classList.toggle('paused');
        pauseBtn.setAttribute('aria-pressed', String(on));
        pauseBtn.textContent = on ? 'Play reel' : 'Pause reel';
        syncReelVideos();
      });
    }

    function reducedOrHidden(el) {
      return reduceMotion || el.hidden;
    }

    // Touch drag swipe
    let touchStartX = 0;
    let startScrollLeft = 0;
    reel.addEventListener(
      'touchstart',
      (e) => {
        if (!e.touches.length) return;
        reel.classList.add('is-manual');
        touchStartX = e.touches[0].clientX;
        startScrollLeft = reel.scrollLeft;
      },
      { passive: true }
    );
    reel.addEventListener(
      'touchmove',
      (e) => {
        if (!e.touches.length) return;
        reel.scrollLeft = startScrollLeft + (touchStartX - e.touches[0].clientX);
      },
      { passive: true }
    );

    syncReelVideos();
  }

  // =========================================================================
  // Selected Work: 4x4 Grid with 3D Perspective Tilt Cards
  // =========================================================================
  function createPlaySvg() {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('width', '10');
    svg.setAttribute('height', '10');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('fill', 'currentColor');
    svg.setAttribute('aria-hidden', 'true');
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute('d', 'M8 5v14l11-7z');
    svg.appendChild(path);
    return svg;
  }

  if (grid && projects.length) {
    projects.forEach((p, idx) => {
      const scene = document.createElement('div');
      scene.className = 'tile-scene';
      scene.dataset.c = p.category;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'tile';

      const mediaClip = document.createElement('div');
      mediaClip.className = 'tile-media-clip';

      const img = document.createElement('img');
      img.src = p.poster;
      img.alt = p.title;
      img.loading = 'lazy';
      if (p.posterPosition) {
        img.style.objectPosition = p.posterPosition;
      }
      if (p.posterFit) {
        img.style.objectFit = p.posterFit;
      }
      if (p.posterBg) {
        mediaClip.style.background = p.posterBg;
      }

      const sheen = document.createElement('div');
      sheen.className = 'tile-sheen';
      sheen.setAttribute('aria-hidden', 'true');

      mediaClip.append(img, sheen);

      const badge = document.createElement('span');
      badge.className = 'tile-badge';
      if (p.type === 'video') {
        badge.appendChild(createPlaySvg());
        badge.appendChild(document.createTextNode('Play'));
      } else {
        badge.textContent = 'View';
      }

      const meta = document.createElement('div');
      meta.className = 'tile-meta';

      const metaTop = document.createElement('div');
      metaTop.className = 'tile-meta-top';

      const num = document.createElement('span');
      num.className = 'tile-index';
      num.textContent = String(idx + 1).padStart(2, '0');

      const cat = document.createElement('span');
      cat.className = 'tile-cat';
      cat.textContent =
        p.categoryLabel || (p.type === 'video' ? p.category + ' / Video' : p.category);

      metaTop.append(num, cat);

      const h3 = document.createElement('h3');
      h3.textContent = p.title;

      meta.append(metaTop, h3);
      btn.append(mediaClip, badge, meta);
      btn.addEventListener('click', () => openProjectDialog(p, btn));
      scene.appendChild(btn);
      grid.appendChild(scene);
    });
  }

  // Category Filters
  if (filters && grid) {
    const categories = ['All', 'Motion', 'Video Editing', 'Live Production', 'Digital'];
    categories.forEach((cat, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'f';
      btn.textContent = cat;
      btn.setAttribute('aria-pressed', String(idx === 0));
      btn.addEventListener('click', () => {
        Array.from(filters.children).forEach((x) => {
          x.setAttribute('aria-pressed', String(x === btn));
        });
        const shown = [];
        Array.from(grid.children).forEach((card) => {
          const hide = idx !== 0 && card.dataset.c !== cat;
          card.hidden = hide;
          if (!hide) shown.push(card);
        });
        if (!reduceMotion && window.gsap) {
          window.gsap.fromTo(
            shown,
            { y: 18, autoAlpha: 0 },
            { y: 0, autoAlpha: 1, duration: 0.45, stagger: 0.03, ease: 'power3.out', overwrite: true }
          );
          if (window.ScrollTrigger) {
            window.ScrollTrigger.refresh();
          }
        }
      });
      filters.appendChild(btn);
    });
  }

  // Experience Timeline
  if (timelineList && timelineItems.length) {
    timelineItems.forEach((item) => {
      const li = document.createElement('li');
      li.textContent = item;
      timelineList.appendChild(li);
    });
  }

  // Copy Email Button
  if (copyBtn) {
    copyBtn.addEventListener('click', () => {
      const email = 'giljmenoza@gmail.com';
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(email).then(
          () => {
            copyBtn.textContent = 'Email copied';
            setTimeout(() => {
              copyBtn.textContent = 'Copy email';
            }, 2200);
          },
          () => {
            copyBtn.textContent = email;
          }
        );
      } else {
        copyBtn.textContent = email;
      }
    });
  }

  // Mailto Contact Form
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = ($('n') && $('n').value.trim()) || '';
      const need = ($('w') && $('w').value.trim()) || '';
      const msg = ($('m') && $('m').value.trim()) || '';
      const body = 'Name: ' + name + '\nProject: ' + need + '\n\n' + msg;
      window.location.href =
        'mailto:giljmenoza@gmail.com?subject=Project%20inquiry&body=' +
        encodeURIComponent(body);
    });
  }

  // =========================================================================
  // Adaptive Header Theme Switch (Dark over Hero -> Light over Gallery)
  // =========================================================================
  if (header && hero && !document.body.classList.contains('legal-page')) {
    const updateHeaderTheme = () => {
      const rect = hero.getBoundingClientRect();
      header.classList.toggle('is-light', rect.bottom <= 74);
    };
    window.addEventListener('scroll', updateHeaderTheme, { passive: true });
    updateHeaderTheme();
  }

  // =========================================================================
  // GSAP + ScrollTrigger + Lenis Smooth Scroll & 3D Interactions
  // =========================================================================
  function splitWords(element) {
    if (element.dataset.splitReady === 'true') return;
    const text = (element.textContent || '').trim();
    if (!text) return;
    const parts = text.split(/(\s+)/);
    element.textContent = '';
    element.setAttribute('aria-label', text);

    parts.forEach((part) => {
      if (!part.trim()) {
        element.appendChild(document.createTextNode(part));
        return;
      }
      const mask = document.createElement('span');
      const word = document.createElement('span');
      mask.className = 'split-word-mask';
      word.className = 'split-word';
      word.textContent = part;
      mask.setAttribute('aria-hidden', 'true');
      mask.appendChild(word);
      element.appendChild(mask);
    });

    element.dataset.splitReady = 'true';
  }

  function initMotion() {
    if (reduceMotion || typeof window.gsap === 'undefined') return;

    const gsap = window.gsap;
    const ScrollTrigger = window.ScrollTrigger;
    if (ScrollTrigger) {
      gsap.registerPlugin(ScrollTrigger);
    }

    // 1. Lenis Smooth Scroll synced with GSAP ticker
    if (typeof window.Lenis !== 'undefined') {
      lenis = new window.Lenis({
        lerp: 0.085,
        smoothWheel: true,
        wheelMultiplier: 0.95,
      });

      if (ScrollTrigger) {
        lenis.on('scroll', ScrollTrigger.update);
      }

      gsap.ticker.add((time) => {
        lenis.raf(time * 1000);
      });
      gsap.ticker.lagSmoothing(0);

      // Smooth anchor links via Lenis
      document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
        anchor.addEventListener('click', (e) => {
          const href = anchor.getAttribute('href');
          if (!href || href === '#') return;
          const target = document.querySelector(href);
          if (!target) return;
          e.preventDefault();
          lenis.scrollTo(target, { offset: href === '#top' ? 0 : -68 });
        });
      });
    }

    // 2. Top scroll progress hairline
    if (progressBar && ScrollTrigger) {
      gsap.to(progressBar, {
        scaleX: 1,
        ease: 'none',
        scrollTrigger: {
          trigger: document.documentElement,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.2,
        },
      });
    }

    // 3. Kinetic Hero Entrance (masked word-by-word reveal)
    const heroHeading = document.querySelector('[data-hero-reveal]');
    const heroFade = document.querySelectorAll('[data-hero-fade]');
    if (heroHeading) {
      splitWords(heroHeading);
      const words = heroHeading.querySelectorAll('.split-word');
      gsap.fromTo(
        words,
        { yPercent: 108, autoAlpha: 0 },
        {
          yPercent: 0,
          autoAlpha: 1,
          duration: 0.92,
          stagger: 0.045,
          ease: 'power4.out',
          delay: 0.08,
        }
      );
    }
    if (heroFade.length) {
      gsap.fromTo(
        heroFade,
        { y: 24, autoAlpha: 0 },
        { y: 0, autoAlpha: 1, duration: 0.85, ease: 'power3.out', delay: 0.28 }
      );
    }

    // 4. Cursor-Reactive 3D Hero Reel Stage (figma-3d-transforms: perspective on .reel-section, tilt on .reel-stage)
    if (reelSection && reelStage && finePointer) {
      const rxTo = gsap.quickTo(reelStage, 'rotationX', { duration: 0.55, ease: 'power3.out' });
      const ryTo = gsap.quickTo(reelStage, 'rotationY', { duration: 0.55, ease: 'power3.out' });
      const xTo = gsap.quickTo(reelStage, 'x', { duration: 0.7, ease: 'power3.out' });

      reelSection.addEventListener('pointermove', (e) => {
        const rect = reelSection.getBoundingClientRect();
        const nx = (e.clientX - rect.left) / rect.width - 0.5;
        const ny = (e.clientY - rect.top) / rect.height - 0.5;
        rxTo(-ny * 3.5);
        ryTo(nx * 4.5);
        xTo(-nx * 14);
      });

      reelSection.addEventListener('pointerleave', () => {
        rxTo(0);
        ryTo(0);
        xTo(0);
      });
    }

    // 5. Tactile 3D Perspective Tilt on Selected Work Cards (desktop fine pointer)
    if (grid && finePointer) {
      grid.querySelectorAll('.tile-scene').forEach((scene) => {
        const card = scene.querySelector('.tile');
        const sheen = scene.querySelector('.tile-sheen');
        if (!card) return;

        const rotX = gsap.quickTo(card, 'rotationX', { duration: 0.42, ease: 'power3.out' });
        const rotY = gsap.quickTo(card, 'rotationY', { duration: 0.42, ease: 'power3.out' });

        scene.addEventListener('pointermove', (e) => {
          const rect = scene.getBoundingClientRect();
          const px = (e.clientX - rect.left) / rect.width;
          const py = (e.clientY - rect.top) / rect.height;
          // Top edge tilts back cleanly; horizontal pointer swivels Y naturally
          rotX((0.5 - py) * 11);
          rotY((px - 0.5) * 12);
          if (sheen) {
            sheen.style.setProperty('--mx', (px * 100).toFixed(1) + '%');
            sheen.style.setProperty('--my', (py * 100).toFixed(1) + '%');
          }
        });

        scene.addEventListener('pointerleave', () => {
          rotX(0);
          rotY(0);
        });
      });
    }

    // 5b. Shared 3D Hover Tilt & Cross-Highlight on Unified Website Composition
    if (finePointer) {
      document.querySelectorAll('[data-device-scene]').forEach((scene) => {
        const stage = scene.querySelector('[data-device-tilt]');
        if (!stage) return;
        const rx = gsap.quickTo(stage, 'rotationX', { duration: 0.55, ease: 'power3.out' });
        const ry = gsap.quickTo(stage, 'rotationY', { duration: 0.55, ease: 'power3.out' });
        const lift = gsap.quickTo(stage, 'y', { duration: 0.55, ease: 'power3.out' });

        scene.addEventListener('pointermove', (e) => {
          const rect = scene.getBoundingClientRect();
          const px = (e.clientX - rect.left) / rect.width;
          const py = (e.clientY - rect.top) / rect.height;
          rx((0.5 - py) * 7.5);
          ry((px - 0.5) * 9.5);
          lift(-5);
        });

        scene.addEventListener('pointerleave', () => {
          rx(0);
          ry(0);
          lift(0);
        });
      });

      // Hovering left/right text gently elevates the matching device
      document.querySelectorAll('[data-web-target]').forEach((copyBlock) => {
        const key = copyBlock.dataset.webTarget;
        const targetDevice = document.querySelector('[data-device-item="' + key + '"]');
        if (!targetDevice) return;
        copyBlock.addEventListener('pointerenter', () => targetDevice.classList.add('is-highlighted'));
        copyBlock.addEventListener('pointerleave', () => targetDevice.classList.remove('is-highlighted'));
      });
    }

    // Subtle scroll-linked parallax separation between foreground phone & laptop
    const fgPhoneFrame = document.querySelector('.mockup-phone .phone-frame');
    const webStage = document.querySelector('.web-showcase');
    if (fgPhoneFrame && webStage && ScrollTrigger) {
      gsap.fromTo(
        fgPhoneFrame,
        { y: 22 },
        {
          y: -12,
          ease: 'none',
          scrollTrigger: {
            trigger: webStage,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 1,
            invalidateOnRefresh: true,
          },
        }
      );
    }

    if (!ScrollTrigger) return;

    // 5c. Selected Numbers One-Time Count-Up Animation
    const countNodes = gsap.utils.toArray('[data-count-to]');
    if (countNodes.length) {
      const metricsTrigger = document.querySelector('.metrics-section') || countNodes[0];
      ScrollTrigger.create({
        trigger: metricsTrigger,
        start: 'top 86%',
        once: true,
        onEnter: () => {
          countNodes.forEach((el, idx) => {
            const target = Number(el.dataset.countTo || 0);
            const prefix = el.dataset.countPrefix || '';
            const suffix = el.dataset.countSuffix || '';
            const counter = { val: 1 };
            gsap.to(counter, {
              val: target,
              duration: 1.45,
              delay: idx * 0.08,
              ease: 'power2.out',
              onUpdate: () => {
                el.textContent =
                  prefix + Math.round(counter.val).toLocaleString('en-US') + suffix;
              },
              onComplete: () => {
                el.textContent = prefix + target.toLocaleString('en-US') + suffix;
              },
            });
          });
        },
      });
    }

    // 6. Scroll-Triggered Split Headings
    gsap.utils.toArray('[data-split-reveal]').forEach((el) => {
      splitWords(el);
      const words = el.querySelectorAll('.split-word');
      gsap.fromTo(
        words,
        { yPercent: 108, autoAlpha: 0 },
        {
          yPercent: 0,
          autoAlpha: 1,
          duration: 0.85,
          stagger: 0.04,
          ease: 'power4.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 86%',
            once: true,
          },
        }
      );
    });

    // 7. Section-by-Section Staggered Reveals
    gsap.utils.toArray('[data-story-section]').forEach((section) => {
      const items = section.querySelectorAll('[data-reveal-item]');
      if (!items.length) return;
      gsap.fromTo(
        items,
        { y: 28, autoAlpha: 0 },
        {
          y: 0,
          autoAlpha: 1,
          duration: 0.85,
          stagger: 0.07,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: section,
            start: 'top 84%',
            once: true,
          },
        }
      );
    });

    // 8. Selected Work Grid Stagger Entrance
    if (grid) {
      const cards = gsap.utils.toArray(grid.querySelectorAll('.tile-scene'));
      gsap.fromTo(
        cards,
        { y: 34, autoAlpha: 0 },
        {
          y: 0,
          autoAlpha: 1,
          duration: 0.8,
          stagger: { amount: 0.45, from: 'start' },
          ease: 'power3.out',
          scrollTrigger: {
            trigger: grid,
            start: 'top 85%',
            once: true,
          },
        }
      );
    }

    // 9. Parallax Layers (Hero grid depth)
    gsap.utils.toArray('[data-parallax-layer]').forEach((layer) => {
      const speed = Number(layer.dataset.speed || -0.14);
      const section = layer.closest('[data-parallax-section]') || layer;
      gsap.to(layer, {
        y: () => window.innerHeight * speed,
        ease: 'none',
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: 'bottom top',
          scrub: 1,
          invalidateOnRefresh: true,
        },
      });
    });

    // 10. Image Scale-on-Scroll Reveals (Websites + Portrait)
    gsap.utils.toArray('[data-scale-media]').forEach((media) => {
      gsap.fromTo(
        media,
        { scale: 1.09 },
        {
          scale: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: media.parentElement || media,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 1,
            invalidateOnRefresh: true,
          },
        }
      );
    });

    // 11. Sticky Card Stack Depth Recession (Desktop >= 960px only)
    const mm = gsap.matchMedia();
    mm.add('(min-width: 961px)', () => {
      gsap.utils.toArray('[data-sticky-stack]').forEach((stack) => {
        const cards = gsap.utils.toArray(stack.querySelectorAll('[data-stack-card]'));
        cards.forEach((card, index) => {
          const nextCard = cards[index + 1];
          if (!nextCard) return;
          gsap.to(card, {
            scale: 0.94,
            autoAlpha: 0.72,
            y: -18,
            ease: 'none',
            scrollTrigger: {
              trigger: nextCard,
              start: 'top 82%',
              end: 'top 22%',
              scrub: true,
              invalidateOnRefresh: true,
            },
          });
        });
      });

      // 12. Kinetic Curtain Reveal Footer
      const footer = document.querySelector('[data-footer-parallax]');
      if (footer) {
        gsap.fromTo(
          footer,
          { yPercent: -10, autoAlpha: 0.88 },
          {
            yPercent: 0,
            autoAlpha: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: footer.parentElement || footer,
              start: 'top bottom',
              end: 'top 40%',
              scrub: 1,
            },
          }
        );
      }
    });

    window.addEventListener('load', () => ScrollTrigger.refresh());
  }

  initMotion();
})();
