/* ==========================================================================
   GILBERT JOHN MEÑOZA — CLEAN-SLATE PORTFOLIO CONTROLLER
   Powers 5-panel expanding photo/video accordion, category filters,
   native <dialog> full-audio lightbox, contact form, motion pause toggle,
   scroll reveals, and reduced-motion compliance.
   ========================================================================== */

(() => {
  'use strict';

  document.documentElement.classList.add('js-ready');

  const EMAIL = 'giljmenoza@gmail.com';
  const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  let userPaused = false;
  let activeFilter = 'all';
  let visibleProjects = [];
  let activeCardIndex = 0;
  let activeModalProjectIndex = 0;

  /* Minimal Category SVG Icons (Consistent 24x24 ViewBox) */
  const ICONS = {
    video: '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><rect x="3" y="5" width="14" height="14" rx="2.5" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M17 10l4-2.5v9L17 14" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/></svg>',
    data: '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M4 19h16M7 16v-5M12 16V7M17 16v-8" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
    graphics: '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><rect x="3.5" y="4.5" width="17" height="15" rx="2.5" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M3.5 15.5l4.5-4.5 3.8 3.8 3-3 5.7 5.2" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/><circle cx="9" cy="9" r="1.3" fill="currentColor"/></svg>',
    production: '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><rect x="3" y="4" width="18" height="12" rx="2" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M8 20h8M12 16v4" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>'
  };

  /* Real Curated Projects Mapped Directly to /assets/ */
  const PROJECTS = [
    {
      id: 'emerge-obb',
      categories: ['all', 'video'],
      icon: 'video',
      categoryLabel: 'Video & Motion',
      quote: '“EMERGE 2026 — Opening Billboard”',
      title: 'EMERGE 2026 Opening Billboard',
      subtitle: 'Animations · 2026 · Motion Identity',
      summary: 'Kinetic 3D typographic opening billboard animated for venue-scale projection at the USeP College of Applied Economics EMERGE Forum.',
      attribution: 'Video & Motion · After Effects, Premiere Pro',
      role: 'Head Organizer & Main Animator — USeP College of Applied Economics',
      tools: ['After Effects', 'Premiere Pro', 'Kinetic Typography', 'Stage Projection'],
      cardMedia: {
        type: 'video',
        src: 'assets/previews/emerge-2026-obb-loop.mp4',
        poster: 'assets/posters/emerge-2026-obb.jpg'
      },
      media: [
        { type: 'video', label: 'Full OBB (1080p · Audio)', src: 'assets/videos/emerge-2026-obb.mp4', poster: 'assets/posters/emerge-2026-obb.jpg' },
        { type: 'image', label: 'EMERGE Session Recap', src: 'assets/images/graphic-emerge-recap.png', alt: 'EMERGE 2026 session recap visual' }
      ]
    },
    {
      id: 'bop',
      categories: ['all', 'data', 'video'],
      icon: 'data',
      categoryLabel: 'Data Analytics',
      quote: '“Philippines 2024: One Big Hole, Three Patches”',
      title: 'Philippines 2024 Balance of Payments Explainer',
      subtitle: 'Data Analytics & Motion · 2024–2025',
      summary: 'Animated macroeconomic explainer breaking down how services (+$14.6B) and remittances (+$31.7B) offset the merchandise goods deficit (−$68.7B).',
      attribution: 'Data Analytics · Macroeconomic Visualization, Premiere Pro',
      role: 'Data Analyst & Motion Designer — Applied Economics Research Group',
      tools: ['Macroeconomic Analysis', 'Data Visualization', 'Premiere Pro', 'Motion Graphics'],
      cardMedia: {
        type: 'video',
        src: 'assets/previews/ecoil-bop-explainer-loop.mp4',
        poster: 'assets/posters/ecoil-bop-explainer.jpg'
      },
      media: [
        { type: 'video', label: 'Full Data Animation (Audio)', src: 'assets/videos/ecoil-bop-explainer.mp4', poster: 'assets/posters/ecoil-bop-explainer.jpg' }
      ]
    },
    {
      id: 'led-systems',
      categories: ['all', 'graphics'],
      icon: 'graphics',
      categoryLabel: 'Graphics & LED',
      quote: '“Stage LED Systems for Regional Conferences”',
      title: 'Stage LED Wall Systems — LEARN 2025 & Pinning',
      subtitle: 'LED Wall Designs · 2025 · Event Stage Visuals',
      summary: 'Ultra-wide LED wall backdrops and animated opening loops built for the International LEARN Conference 2025 and USeP Pinning Ceremonies.',
      attribution: 'Graphics & LED · After Effects, Resolume Arena, Canva',
      role: 'LED Visual Designer & Technical Production Lead',
      tools: ['After Effects', 'Resolume Arena', 'Canva', 'Wide-Format Stage Layout'],
      cardMedia: {
        type: 'video',
        src: 'assets/previews/learn-2025-led-obb-loop.mp4',
        poster: 'assets/posters/learn-2025-led-obb.jpg'
      },
      media: [
        { type: 'video', label: 'LEARN 2025 LED OBB (Audio)', src: 'assets/videos/learn-2025-led-obb.mp4', poster: 'assets/posters/learn-2025-led-obb.jpg' },
        { type: 'image', label: 'CEd Pinning 2025 Wide LED', src: 'assets/images/led-ced-pinning-2025.png', alt: 'USeP College of Education Pinning Ceremony 2025 wide LED backdrop' },
        { type: 'image', label: 'CAEc Banyuhay 2025 LED', src: 'assets/images/led-caec-banyuhay-2025.png', alt: 'USeP College of Applied Economics Banyuhay 2025 Pinning Ceremony LED backdrop' }
      ]
    },
    {
      id: 'dpysp-poster',
      categories: ['all', 'graphics'],
      icon: 'graphics',
      categoryLabel: 'Graphics & LED',
      quote: '“DOST-PCAARRD Mindanao Visual Campaigns”',
      title: 'DPYSP Mindanao Poster & Editorial Collateral',
      subtitle: 'Some Graphics · 2025–2026 · CAEc-SERDAC',
      summary: 'Institutional posters, program primers, and guidebook covers communicating science immersion across Mindanao for DOST-PCAARRD.',
      attribution: 'Graphics & LED · Editorial Design, Canva',
      role: 'Creative Designer & Publication Editor — DPYSP Mindanao',
      tools: ['Canva', 'Editorial Layout', 'Institutional Branding', 'Print Collateral'],
      cardMedia: {
        type: 'image',
        src: 'assets/images/graphic-dpysp-poster.png',
        alt: 'DOST-PCAARRD Youth Science Program in the Regions Mindanao poster',
        topCrop: true
      },
      media: [
        { type: 'image', label: 'DPYSP Program Poster', src: 'assets/images/graphic-dpysp-poster.png', alt: 'DOST-PCAARRD Mindanao informational poster' },
        { type: 'image', label: 'Student Guidebook Cover', src: 'assets/images/graphic-student-guidebook.png', alt: 'DOST-PCAARRD Mindanao Student Guidebook cover' },
        { type: 'image', label: 'DPYSP Primer Graphic', src: 'assets/images/graphic-dpysp-primer.png', alt: 'DOST-PCAARRD Youth Science Program primer' },
        { type: 'image', label: 'EMERGE Session Recap', src: 'assets/images/graphic-emerge-recap.png', alt: 'EMERGE 2026 session recap visual' }
      ]
    },
    {
      id: 'live-tech',
      categories: ['all', 'graphics'],
      icon: 'production',
      categoryLabel: 'Event Production',
      quote: '“Live Technical Direction from FOH to Broadcast”',
      title: 'Live Technical Direction — Graduation, ICAS & DPYSP',
      subtitle: 'Documentations · 2024–2026 · Live Production',
      summary: 'Multi-screen Resolume Arena LED switching, OBS livestreaming, and floor direction across university-wide and international conferences.',
      attribution: 'Event Production · Resolume Arena, OBS Studio',
      role: 'Technical Committee Head (LIKHA) & Technical/Creatives Head (6th ICAS)',
      tools: ['Resolume Arena', 'OBS Studio', 'Live Switching', 'Floor Direction'],
      cardMedia: {
        type: 'image',
        src: 'assets/images/doc-graduation-tech-2025.png',
        alt: 'Front-of-house Resolume Arena technical control booth at USeP Graduation 2025'
      },
      media: [
        { type: 'image', label: 'Graduation 2025 FOH Booth', src: 'assets/images/doc-graduation-tech-2025.png', alt: 'USeP Graduation 2025 FOH Resolume switching booth' },
        { type: 'image', label: 'DPYSP Mindanao Tech Booth', src: 'assets/images/doc-dpysp-tech-booth.png', alt: 'DOST-PCAARRD Mindanao technical booth' },
        { type: 'video', label: 'EMERGE Live OBS Clip', src: 'assets/videos/emerge-live-tech.mp4', poster: 'assets/posters/emerge-live-tech.jpg' },
        { type: 'image', label: '6th ICAS Technical Team', src: 'assets/images/doc-icas-conference-team.jpg', alt: '6th ICAS technical and creatives team' },
        { type: 'image', label: 'EMERGE Stage Production', src: 'assets/images/doc-emerge-forum-stage.jpg', alt: 'EMERGE Forum stage documentation' }
      ]
    },
    {
      id: 'dpysp-film',
      categories: ['video'],
      icon: 'video',
      categoryLabel: 'Video & Motion',
      quote: '“DPYSP Mindanao — Batch 1 Documentary Highlights”',
      title: 'DPYSP Mindanao Highlights Film & Opening Billboard',
      subtitle: 'Video Edits & Animations · 2025–2026',
      summary: 'End-to-end documentary editing, color grading, and atmospheric opening billboard animation produced under CAEc-SERDAC.',
      attribution: 'Video & Motion · Premiere Pro, After Effects',
      role: 'Technical Production & Lead Editor — DPYSP Mindanao',
      tools: ['Premiere Pro', 'After Effects', 'Color Grading', 'Documentary Editing'],
      cardMedia: {
        type: 'video',
        src: 'assets/previews/dpysp-highlights-loop.mp4',
        poster: 'assets/posters/dpysp-highlights.jpg'
      },
      media: [
        { type: 'video', label: 'Batch 1 Highlights (HD · Audio)', src: 'assets/videos/dpysp-highlights.mp4', poster: 'assets/posters/dpysp-highlights.jpg' },
        { type: 'video', label: 'DPYSP Opening Billboard', src: 'assets/videos/dpysp-obb.mp4', poster: 'assets/posters/dpysp-obb.jpg' }
      ]
    },
    {
      id: 'icas-avp',
      categories: ['video'],
      icon: 'video',
      categoryLabel: 'Video & Motion',
      quote: '“6th ICAS 2026 — Conference OBB & Safety AVP”',
      title: '6th International Conference on Arts & Sciences AVP',
      subtitle: 'Animations · 2026 · International Conference',
      summary: 'Conference opening billboard paired with an animated architectural floor-plan evacuation explainer for international delegates at USeP.',
      attribution: 'Video & Motion · After Effects, Spatial Motion',
      role: 'Technical & Creatives Head — 6th ICAS 2026',
      tools: ['After Effects', 'Vector Floor-Plan Animation', 'Audio Mixing'],
      cardMedia: {
        type: 'video',
        src: 'assets/previews/icas-2026-obb-loop.mp4',
        poster: 'assets/posters/icas-2026-obb.jpg'
      },
      media: [
        { type: 'video', label: 'ICAS 2026 OBB (Audio)', src: 'assets/videos/icas-2026-obb.mp4', poster: 'assets/posters/icas-2026-obb.jpg' },
        { type: 'video', label: 'Social Hall Evacuation AVP', src: 'assets/videos/icas-evacuation-avp.mp4', poster: 'assets/posters/icas-evacuation-avp.jpg' }
      ]
    },
    {
      id: 'creator-reel',
      categories: ['video'],
      icon: 'video',
      categoryLabel: 'Video & Motion',
      quote: '“Production Toolkit & Vertical Social Reels”',
      title: 'Creator Introduction Reel & EMERGE Vertical Promo',
      subtitle: 'Other Outputs · 2026 · Motion UI & Short-Form',
      summary: 'Self-directed introduction reel with animated HUD skill bars and picture-in-picture previews, paired with the EMERGE vertical promo.',
      attribution: 'Video & Motion · Premiere Pro, After Effects, Canva',
      role: 'Director, Editor & Motion Designer',
      tools: ['Premiere Pro', 'After Effects', 'Canva', 'Kinetic Subtitles'],
      cardMedia: {
        type: 'video',
        src: 'assets/previews/creator-intro-reel-loop.mp4',
        poster: 'assets/posters/creator-intro-reel.jpg'
      },
      media: [
        { type: 'video', label: 'Video Introduction (Audio)', src: 'assets/videos/creator-intro-reel.mp4', poster: 'assets/posters/creator-intro-reel.jpg' },
        { type: 'video', label: 'EMERGE Vertical Promo (9:16)', src: 'assets/videos/emerge-forum-promo.mp4', poster: 'assets/posters/emerge-forum-promo.jpg' }
      ]
    },
    {
      id: 'hvcdp-cacao',
      categories: ['data'],
      icon: 'data',
      categoryLabel: 'Data Analytics',
      quote: '“HVCDP Cacao Program Impact Evaluation”',
      title: 'HVCDP Cacao Development Program Evaluation',
      subtitle: 'Data Analytics · 2025 · USeP & DA-RFO XI',
      summary: 'Theory-based mixed-methods evaluation across 380 farmer surveys, Pearson Chi-square testing, and 6.97M allocated seedlings in Davao Region.',
      attribution: 'Data Analytics · Mixed-Methods Evaluation, SERDAC',
      role: 'Research Visual Designer & Analytics Contributor — CAEc-SERDAC',
      tools: ['Impact Evaluation', 'Statistical Synthesis', 'Research Infographic', 'Excel'],
      cardMedia: {
        type: 'image',
        src: 'assets/images/data-hvcdp-cacao-evaluation.png',
        alt: 'HVCDP Cacao Development Program impact evaluation poster',
        topCrop: true
      },
      media: [
        { type: 'image', label: 'Full Evaluation Poster', src: 'assets/images/data-hvcdp-cacao-evaluation.png', alt: 'HVCDP Cacao impact evaluation infographic' },
        { type: 'image', label: 'DOST-Mindanao Research Cover', src: 'assets/images/data-socio-economic-research.png', alt: 'DOST-Mindanao Socio-Economic Research cover' }
      ]
    },
    {
      id: 'enggkindle',
      categories: ['data'],
      icon: 'data',
      categoryLabel: 'Data Analytics',
      quote: '“Project EnggKindle Electrification Sustainability”',
      title: 'Project EnggKindle — Terminal Impact Assessment',
      subtitle: 'Data Analytics · 2025 · USeP-CAEc & SERDAC',
      summary: 'Impact evaluation terminal report examining household electrification sustainability in coordination with USM and SERDAC Mindanao.',
      attribution: 'Data Analytics · Program Evaluation, Reporting',
      role: 'Project Evaluation Team — USeP-CAEc / SERDAC Mindanao',
      tools: ['Project Evaluation', 'Impact Assessment', 'Survey Analysis', 'Editorial Design'],
      cardMedia: {
        type: 'image',
        src: 'assets/images/data-enggkindle-impact-report.png',
        alt: 'Report on the Impact Assessment of Project EnggKindle',
        topCrop: true
      },
      media: [
        { type: 'image', label: 'Terminal Report Cover', src: 'assets/images/data-enggkindle-impact-report.png', alt: 'Project EnggKindle terminal impact assessment cover' }
      ]
    },
    {
      id: 'gstar-fx',
      categories: ['data'],
      icon: 'data',
      categoryLabel: 'Spatial Econometrics · Summary Only',
      quote: '“ASEAN-5 Exchange Rate Spillovers via GSTAR”',
      title: 'Daily Exchange Rate Spillovers in the ASEAN-5 (GSTAR)',
      subtitle: 'Empirical Study Summary · 2026 · RStudio',
      summary: 'Trade-weighted GSTAR(1,1) model across 1,248 daily trading observations (2021–2025), cutting Malaysian ringgit holdout RMSE by 8.1% (p = 0.022).',
      attribution: 'Data Analytics · RStudio, GSTAR, Diebold–Mariano',
      role: 'Lead Co-Author & Quantitative Modeler — USeP College of Applied Economics',
      tools: ['RStudio', 'GSTAR(1,1)', 'tidyverse · vars · urca', 'Newey–West & DM Tests'],
      cardMedia: { type: 'dossier', variant: 'fx' },
      media: [
        {
          type: 'brief',
          label: 'Executive Research Summary',
          badge: 'Summary Only — Unpublished Study (Manuscript Not Shared)',
          points: [
            'Estimates a bilateral export-share weighted GSTAR(1,1) model in R across IDR, MYR, PHP, SGD, and THB daily log returns (1,248 aligned trading days, 2021–2025).',
            'Identifies statistically significant in-sample spatial spillovers for MYR (0.631) and IDR (0.482), driven primarily by prior-day Singapore dollar lead–lag transmission.',
            'Out of sample across 261 trading days in 2025, GSTAR lowers Malaysian ringgit RMSE by 8.1% vs. random walk (Diebold–Mariano p = 0.022, robust to expanding-window re-estimation).'
          ]
        }
      ]
    },
    {
      id: 'gstar-ann',
      categories: ['data'],
      icon: 'data',
      categoryLabel: 'Spatial ML Thesis · Summary Only',
      quote: '“Hybrid GSTAR–ANN Financial Forecasting”',
      title: 'Hybrid Spatial & Neural Additive Forecasting Thesis',
      subtitle: 'Undergraduate Thesis Summary · 2026 · RStudio',
      summary: 'Two-stage additive GSTAR–ANN framework modeling linear cross-market spillovers first and training a neural network exclusively on residuals.',
      attribution: 'Data Analytics · RStudio, GSTAR, Artificial Neural Networks',
      role: 'Sole Author — BS Economics Thesis (University of Southeastern Philippines)',
      tools: ['RStudio', 'Hybrid GSTAR–ANN', 'neuralnet / RSNNS', 'ARIMA & VAR Benchmarks'],
      cardMedia: { type: 'dossier', variant: 'ann' },
      media: [
        {
          type: 'brief',
          label: 'Thesis Methodology Summary',
          badge: 'Summary Only — Thesis Manuscript Not Publicly Shared',
          points: [
            'Evaluates weekly ASEAN-5 equity indices (JKSE, FBMKLCI, PSEi, STI, SET; 2012–2026) using UN Comtrade bilateral trade weights without look-ahead bias.',
            'Stage 1 extracts linear temporal and spatial dependence via GSTAR; Stage 2 trains a sigmoid feedforward ANN strictly on GSTAR residuals to capture nonlinear volatility clustering.',
            'Benchmarked over 2024–mid-2026 against Random Walk, ARIMA, VAR, standalone GSTAR, standalone ANN, and Hybrid ARIMA–ANN via MAE, RMSE, MAPE, Diebold–Mariano, and Pesaran–Timmermann tests.'
          ]
        }
      ]
    },
    {
      id: 'ced-pinning',
      categories: ['graphics'],
      icon: 'graphics',
      categoryLabel: 'Graphics & LED',
      quote: '“USeP College of Education Pinning Ceremony 2025”',
      title: 'CEd & CAEc Pinning Ceremony Stage LED Designs',
      subtitle: 'LED Wall Designs · 2025 · Ceremonial Visuals',
      summary: 'High-resolution wide-aspect ceremonial LED stage backdrops crafted for the University Gymnasium and Social Hall.',
      attribution: 'Graphics & LED · Wide-Format LED Design, Canva',
      role: 'Stage Visual Designer — USeP',
      tools: ['Wide-Format LED Layout', 'Canva', 'Typography', 'Stage Lighting Integration'],
      cardMedia: {
        type: 'image',
        src: 'assets/images/led-ced-pinning-2025.png',
        alt: 'USeP College of Education Pinning Ceremony 2025 wide LED stage visual'
      },
      media: [
        { type: 'image', label: 'CEd Pinning 2025 Wide LED', src: 'assets/images/led-ced-pinning-2025.png', alt: 'USeP College of Education Pinning Ceremony 2025 LED' },
        { type: 'image', label: 'CAEc Banyuhay 2025 LED', src: 'assets/images/led-caec-banyuhay-2025.png', alt: 'USeP CAEc Banyuhay 2025 LED' }
      ]
    },
    {
      id: 'emerge-collateral',
      categories: ['graphics'],
      icon: 'graphics',
      categoryLabel: 'Graphics & LED',
      quote: '“The Future of Money — EMERGE Collateral”',
      title: 'EMERGE Forum & Research Publication Visuals',
      subtitle: 'Some Graphics · 2025–2026 · Event Identity',
      summary: 'Cohesive digital recaps, research series covers, and conference identity visuals built for academic and policy audiences.',
      attribution: 'Graphics & LED · Brand Identity, Canva',
      role: 'Creatives Lead — College of Applied Economics',
      tools: ['Canva', 'Brand Systems', 'Social Recaps', 'Publication Covers'],
      cardMedia: {
        type: 'image',
        src: 'assets/images/graphic-emerge-recap.png',
        alt: 'EMERGE 2026 The Future of Money session recap graphic'
      },
      media: [
        { type: 'image', label: 'EMERGE Session Recap', src: 'assets/images/graphic-emerge-recap.png', alt: 'EMERGE 2026 session recap visual' },
        { type: 'image', label: 'DOST-Mindanao Research Cover', src: 'assets/images/data-socio-economic-research.png', alt: 'DOST-Mindanao Socio-Economic Research cover' }
      ]
    }
  ];

  /* DOM Elements */
  const announcer = document.getElementById('announcer');
  const accordion = document.getElementById('accordion');
  const filterTabs = document.querySelectorAll('.filters__tab');
  const motionToggle = document.getElementById('motionToggle');
  const heroReel = document.getElementById('heroReel');
  const copyEmailBtn = document.getElementById('copyEmail');

  const projectDialog = document.getElementById('projectDialog');
  const lbCategory = document.getElementById('lbCategory');
  const lbTitle = document.getElementById('lbTitle');
  const lbSub = document.getElementById('lbSub');
  const lbDesc = document.getElementById('lbDesc');
  const lbRole = document.getElementById('lbRole');
  const lbTools = document.getElementById('lbTools');
  const lbStage = document.getElementById('lbStage');
  const lbPills = document.getElementById('lbPills');
  const lbPrev = document.getElementById('lbPrev');
  const lbNext = document.getElementById('lbNext');

  const contactDialog = document.getElementById('contactDialog');
  const contactForm = document.getElementById('contactForm');

  function announce(msg) {
    if (!announcer) return;
    announcer.textContent = '';
    window.requestAnimationFrame(() => {
      announcer.textContent = msg;
    });
  }

  function isMotionPaused() {
    return userPaused || reducedMotionQuery.matches;
  }

  /* ========================================================================
     5-PANEL HORIZONTAL EXPANDING ACCORDION
     ======================================================================== */
  function createDossierSvg(variant) {
    const path =
      variant === 'fx'
        ? '<path d="M24 220 L86 196 L148 205 L210 156 L272 172 L334 114 L396 128 L458 76 L520 56" fill="none" stroke="#00B4D8" stroke-width="2.5"/><path d="M24 236 L86 228 L148 238 L210 218 L272 224 L334 210 L396 218 L458 206 L520 202" fill="none" stroke="rgba(144,224,239,0.45)" stroke-width="1.8" stroke-dasharray="6 6"/>'
        : '<g stroke="#00B4D8" stroke-width="1.6" fill="none"><circle cx="110" cy="110" r="14"/><circle cx="110" cy="180" r="14"/><circle cx="110" cy="250" r="14"/><circle cx="270" cy="135" r="16"/><circle cx="270" cy="225" r="16"/><circle cx="430" cy="180" r="18"/><line x1="124" y1="110" x2="254" y2="135"/><line x1="124" y1="110" x2="254" y2="225"/><line x1="124" y1="180" x2="254" y2="135"/><line x1="124" y1="180" x2="254" y2="225"/><line x1="124" y1="250" x2="254" y2="135"/><line x1="124" y1="250" x2="254" y2="225"/><line x1="286" y1="135" x2="412" y2="180"/><line x1="286" y1="225" x2="412" y2="180"/></g>';
    return `<svg class="dossier-bg-svg" viewBox="0 0 540 320" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${path}</svg>`;
  }

  function renderAccordion(filterKey, { syncUrl = true } = {}) {
    activeFilter = filterKey;
    visibleProjects = PROJECTS.filter((p) => p.categories.includes(filterKey)).slice(0, 5);
    activeCardIndex = 0;

    filterTabs.forEach((tab) => {
      const selected = tab.dataset.filter === filterKey;
      tab.setAttribute('aria-selected', String(selected));
      tab.tabIndex = selected ? 0 : -1;
    });

    if (syncUrl && window.history && typeof window.history.replaceState === 'function') {
      const url = new URL(window.location.href);
      if (filterKey === 'all') {
        url.searchParams.delete('filter');
      } else {
        url.searchParams.set('filter', filterKey);
      }
      window.history.replaceState(null, '', url.toString());
    }

    accordion.innerHTML = '';

    visibleProjects.forEach((project, index) => {
      const li = document.createElement('li');
      li.className = `acc-card${index === 0 ? ' is-active' : ''}`;
      li.tabIndex = 0;
      li.setAttribute('role', 'button');
      li.setAttribute('aria-expanded', String(index === 0));
      li.setAttribute('aria-label', `${project.title} — ${project.categoryLabel}`);

      let mediaHtml = '';
      if (project.cardMedia.type === 'video') {
        mediaHtml = `<div class="acc-card__media"><video class="js-preview" src="${project.cardMedia.src}" poster="${project.cardMedia.poster}" muted ${isMotionPaused() ? '' : 'autoplay'} loop playsinline preload="metadata"></video></div>`;
      } else if (project.cardMedia.type === 'image') {
        mediaHtml = `<div class="acc-card__media${project.cardMedia.topCrop ? ' acc-card__media--top' : ''}"><img src="${project.cardMedia.src}" alt="${project.cardMedia.alt}" loading="lazy" decoding="async"></div>`;
      } else {
        mediaHtml = `<div class="acc-card__media acc-card__media--dossier">${createDossierSvg(project.cardMedia.variant)}</div>`;
      }

      li.innerHTML = `
        ${mediaHtml}
        <div class="acc-card__scrim" aria-hidden="true"></div>
        <div class="acc-card__slice-icon" aria-hidden="true">${ICONS[project.icon] || ICONS.video}</div>
        <div class="acc-card__content">
          <div class="acc-card__top">
            <span class="acc-card__badge" aria-hidden="true">${ICONS[project.icon] || ICONS.video}</span>
            <h3 class="acc-card__quote">${project.quote}</h3>
          </div>
          <div class="acc-card__bottom">
            <p class="acc-card__summary">${project.summary}</p>
            <div class="acc-card__meta-row">
              <p class="acc-card__attr">— ${project.attribution}</p>
              <button type="button" class="acc-card__cta" data-open-project="${project.id}">
                Open Full Project
                <svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true"><path d="M5 12h14m-5-5l5 5-5 5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>
              </button>
            </div>
          </div>
        </div>
      `;

      li.addEventListener('click', (event) => {
        const cta = event.target.closest('[data-open-project]');
        if (cta) {
          event.stopPropagation();
          openProjectDialog(cta.dataset.openProject);
          return;
        }
        if (activeCardIndex !== index) {
          setActiveCard(index);
        } else {
          openProjectDialog(project.id);
        }
      });

      li.addEventListener('focus', () => {
        if (li.matches(':focus-visible') && activeCardIndex !== index) {
          setActiveCard(index);
        }
      });

      li.addEventListener('keydown', (event) => {
        if (event.target.closest('button')) return;
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          if (activeCardIndex !== index) {
            setActiveCard(index);
          } else {
            openProjectDialog(project.id);
          }
        } else if (event.key === 'ArrowRight') {
          event.preventDefault();
          const next = (index + 1) % visibleProjects.length;
          setActiveCard(next);
          accordion.children[next]?.focus();
        } else if (event.key === 'ArrowLeft') {
          event.preventDefault();
          const prev = (index - 1 + visibleProjects.length) % visibleProjects.length;
          setActiveCard(prev);
          accordion.children[prev]?.focus();
        }
      });

      accordion.appendChild(li);
    });

    syncPreviewVideos();
  }

  function setActiveCard(nextIndex) {
    activeCardIndex = nextIndex;
    Array.from(accordion.children).forEach((card, idx) => {
      const active = idx === nextIndex;
      card.classList.toggle('is-active', active);
      card.setAttribute('aria-expanded', String(active));
    });
  }

  /* Category Filter Tab Click & Arrow-Key Navigation */
  filterTabs.forEach((tab, idx) => {
    tab.addEventListener('click', () => {
      renderAccordion(tab.dataset.filter);
      announce(`Showing ${visibleProjects.length} works in ${tab.textContent}.`);
    });
    tab.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
        event.preventDefault();
        const dir = event.key === 'ArrowRight' ? 1 : -1;
        const nextTab = filterTabs[(idx + dir + filterTabs.length) % filterTabs.length];
        nextTab.focus();
        renderAccordion(nextTab.dataset.filter);
      }
    });
  });

  /* ========================================================================
     NATIVE <dialog> PROJECT LIGHTBOX
     ======================================================================== */
  function stopLightboxVideo() {
    const vid = lbStage.querySelector('video');
    if (vid) {
      vid.pause();
      vid.removeAttribute('src');
      vid.load();
    }
  }

  function renderLightboxMedia(project, mediaIndex, animate = false) {
    const draw = () => {
      stopLightboxVideo();
      lbStage.innerHTML = '';
      lbStage.classList.remove('lightbox__stage--brief');

      const item = project.media[mediaIndex] || project.media[0];
      if (!item) return;

      if (item.type === 'video') {
        const video = document.createElement('video');
        video.src = item.src;
        if (item.poster) video.poster = item.poster;
        video.controls = true;
        video.playsInline = true;
        video.preload = 'metadata';
        lbStage.appendChild(video);
        if (!isMotionPaused()) {
          video.play().catch(() => {
            video.muted = true;
            video.play().catch(() => {});
          });
        }
      } else if (item.type === 'image') {
        const img = document.createElement('img');
        img.src = item.src;
        img.alt = item.alt || project.title;
        lbStage.appendChild(img);
      } else if (item.type === 'brief') {
        lbStage.classList.add('lightbox__stage--brief');
        const badge = document.createElement('span');
        badge.className = 'brief__badge';
        badge.textContent = item.badge;
        const list = document.createElement('ul');
        list.className = 'brief__list';
        item.points.forEach((pt) => {
          const li = document.createElement('li');
          li.textContent = pt;
          list.appendChild(li);
        });
        lbStage.append(badge, list);
      }

      lbPills.querySelectorAll('.pill-btn').forEach((btn, i) => {
        btn.setAttribute('aria-pressed', String(i === mediaIndex));
      });
    };

    if (animate && !isMotionPaused()) {
      lbStage.classList.add('is-swapping');
      window.setTimeout(() => {
        draw();
        window.requestAnimationFrame(() => lbStage.classList.remove('is-swapping'));
      }, 110);
    } else {
      lbStage.classList.remove('is-swapping');
      draw();
    }
  }

  function populateProjectDialog(projectIndex) {
    activeModalProjectIndex = (projectIndex + PROJECTS.length) % PROJECTS.length;
    const project = PROJECTS[activeModalProjectIndex];

    lbCategory.textContent = project.categoryLabel;
    lbTitle.textContent = project.title;
    lbSub.textContent = project.subtitle;
    lbDesc.textContent = project.summary;
    lbRole.textContent = project.role;

    lbTools.innerHTML = '';
    project.tools.forEach((tool) => {
      const li = document.createElement('li');
      li.textContent = tool;
      lbTools.appendChild(li);
    });

    lbPills.innerHTML = '';
    if (project.media.length > 1) {
      project.media.forEach((m, i) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'pill-btn';
        btn.textContent = m.label;
        btn.setAttribute('aria-pressed', String(i === 0));
        btn.addEventListener('click', () => renderLightboxMedia(project, i, true));
        lbPills.appendChild(btn);
      });
    }

    renderLightboxMedia(project, 0, false);
  }

  function openProjectDialog(projectId) {
    const idx = PROJECTS.findIndex((p) => p.id === projectId);
    if (idx === -1) return;
    populateProjectDialog(idx);
    pauseAllPreviews();
    document.body.classList.add('dialog-open');
    projectDialog.showModal();
  }

  function closeProjectDialog() {
    stopLightboxVideo();
    if (projectDialog.open) projectDialog.close();
    document.body.classList.remove('dialog-open');
    syncPreviewVideos();
  }

  projectDialog.addEventListener('close', () => {
    stopLightboxVideo();
    document.body.classList.remove('dialog-open');
    syncPreviewVideos();
  });

  projectDialog.querySelectorAll('[data-close]').forEach((el) => {
    el.addEventListener('click', closeProjectDialog);
  });

  lbPrev.addEventListener('click', () => populateProjectDialog(activeModalProjectIndex - 1));
  lbNext.addEventListener('click', () => populateProjectDialog(activeModalProjectIndex + 1));

  /* Hero chart button & any static [data-open-project] triggers */
  document.querySelectorAll('[data-open-project]').forEach((btn) => {
    btn.addEventListener('click', () => openProjectDialog(btn.dataset.openProject));
  });

  /* ========================================================================
     CONTACT DIALOG & COPY EMAIL
     ======================================================================== */
  function openContactDialog() {
    document.body.classList.add('dialog-open');
    contactDialog.showModal();
  }

  function closeContactDialog() {
    if (contactDialog.open) contactDialog.close();
    document.body.classList.remove('dialog-open');
  }

  document.querySelectorAll('[data-open-contact]').forEach((btn) => {
    btn.addEventListener('click', openContactDialog);
  });

  contactDialog.querySelectorAll('[data-close]').forEach((el) => {
    el.addEventListener('click', closeContactDialog);
  });

  contactDialog.addEventListener('close', () => {
    document.body.classList.remove('dialog-open');
  });

  if (contactForm) {
    contactForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const name = document.getElementById('cfName').value.trim();
      const topic = document.getElementById('cfTopic').value.trim();
      const message = document.getElementById('cfMessage').value.trim();
      const subject = encodeURIComponent(`[Portfolio] ${topic} — ${name}`);
      const body = encodeURIComponent(`Hi Gilbert,\n\n${message}\n\nBest regards,\n${name}`);
      window.location.href = `mailto:${EMAIL}?subject=${subject}&body=${body}`;
      closeContactDialog();
    });
  }

  if (copyEmailBtn) {
    copyEmailBtn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(EMAIL);
        copyEmailBtn.textContent = 'Copied giljmenoza@gmail.com';
        announce(`Copied ${EMAIL} to clipboard.`);
      } catch {
        copyEmailBtn.textContent = EMAIL;
      }
      window.setTimeout(() => {
        copyEmailBtn.textContent = 'Copy email address';
      }, 2200);
    });
  }

  /* ========================================================================
     PREVIEW VIDEO PLAYBACK, PAUSE/PLAY TOGGLE & REDUCED MOTION
     ======================================================================== */
  function pauseAllPreviews() {
    document.querySelectorAll('.js-preview').forEach((vid) => vid.pause());
  }

  function syncPreviewVideos() {
    const paused = isMotionPaused() || projectDialog.open;
    if (motionToggle) {
      motionToggle.setAttribute('aria-pressed', String(isMotionPaused()));
      motionToggle.setAttribute(
        'aria-label',
        isMotionPaused() ? 'Play video previews' : 'Pause video previews'
      );
    }
    document.querySelectorAll('.js-preview').forEach((vid) => {
      if (paused) {
        vid.removeAttribute('autoplay');
        vid.pause();
      } else {
        vid.play().catch(() => {});
      }
    });
  }

  if (motionToggle) {
    motionToggle.addEventListener('click', () => {
      userPaused = !userPaused;
      syncPreviewVideos();
      announce(userPaused ? 'Video previews paused.' : 'Video previews playing.');
    });
  }

  if (typeof reducedMotionQuery.addEventListener === 'function') {
    reducedMotionQuery.addEventListener('change', syncPreviewVideos);
  }

  /* ========================================================================
     SCROLL REVEALS & TOP NAV ACTIVE SECTION SYNC
     ======================================================================== */
  const revealEls = document.querySelectorAll('.reveal');
  const navLinks = document.querySelectorAll('.topbar__nav a[href^="#"]');
  const sections = document.querySelectorAll('section[id]');

  if (!reducedMotionQuery.matches && 'IntersectionObserver' in window) {
    const revealObs = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.06, rootMargin: '0px 0px -30px 0px' }
    );
    revealEls.forEach((el) => revealObs.observe(el));

    const navObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = entry.target.getAttribute('id');
          navLinks.forEach((link) => {
            link.classList.toggle('is-active', link.getAttribute('href') === `#${id}`);
          });
        });
      },
      { threshold: 0, rootMargin: '-25% 0px -60% 0px' }
    );
    sections.forEach((s) => navObs.observe(s));
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }

  /* Keyboard shortcuts inside open project dialog */
  document.addEventListener('keydown', (event) => {
    if (!projectDialog.open) return;
    if (event.key === 'ArrowLeft') populateProjectDialog(activeModalProjectIndex - 1);
    if (event.key === 'ArrowRight') populateProjectDialog(activeModalProjectIndex + 1);
  });

  /* Initial Render (Restoring ?filter= query param if present) */
  const paramFilter = new URLSearchParams(window.location.search).get('filter');
  const validInitial = ['all', 'video', 'data', 'graphics'].includes(paramFilter) ? paramFilter : 'all';
  renderAccordion(validInitial, { syncUrl: false });
})();
