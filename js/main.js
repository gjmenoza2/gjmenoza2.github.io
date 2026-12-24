(function () {
  const $ = (id) => document.getElementById(id);
  const yearEl = $("y");
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  const projects = window.PORTFOLIO_PROJECTS || [];
  const timelineItems = window.PORTFOLIO_TIMELINE || [];

  const track = $("track");
  const reel = $("reel");
  const pauseBtn = $("pause");
  const grid = $("grid");
  const filters = $("filters");
  const timelineList = $("time");
  const dialog = $("d");
  const dialogMedia = $("dmedia");
  const dialogCat = $("dcat");
  const dialogTitle = $("dt");
  const dialogBody = $("db");
  const copyBtn = $("copy-email");
  const form = $("form");

  let lastTrigger = null;

  function openProjectDialog(project, triggerEl) {
    if (!dialog) return;
    lastTrigger = triggerEl || document.activeElement;
    dialogMedia.innerHTML = "";
    dialogCat.textContent = project.category;
    dialogTitle.textContent = project.title;
    dialogBody.textContent = project.summary;

    if (project.type === "video" && project.video) {
      const video = document.createElement("video");
      video.src = project.video;
      video.poster = project.poster || "";
      video.controls = true;
      video.setAttribute("controlsList", "nodownload");
      video.disablePictureInPicture = true;
      video.playsInline = true;
      video.preload = "metadata";
      video.addEventListener("contextmenu", (e) => e.preventDefault());
      dialogMedia.appendChild(video);
    } else if (project.image || project.poster) {
      const img = document.createElement("img");
      img.src = project.image || project.poster;
      img.alt = project.title;
      dialogMedia.appendChild(img);
    }

    dialog.showModal();
  }

  if (dialog) {
    dialog.addEventListener("close", () => {
      const vid = dialogMedia.querySelector("video");
      if (vid) {
        vid.pause();
        vid.removeAttribute("src");
        vid.load();
      }
      dialogMedia.innerHTML = "";
      if (lastTrigger && typeof lastTrigger.focus === "function") {
        lastTrigger.focus();
      }
    });

    dialog.addEventListener("click", (e) => {
      const rect = dialog.getBoundingClientRect();
      const inside =
        e.clientX >= rect.left &&
        e.clientX <= rect.right &&
        e.clientY >= rect.top &&
        e.clientY <= rect.bottom;
      if (!inside) {
        dialog.close();
      }
    });
  }

  // Hero reel
  if (track && reel && projects.length) {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const reelProjects = projects.filter((p) => p.inReel);
    const passes = reducedMotion ? 1 : 2;
    const reelVideos = [];

    for (let k = 0; k < passes; k++) {
      reelProjects.forEach((p) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "reel-item";
        btn.style.width = (p.reelWidth || 220) + "px";
        btn.setAttribute("aria-label", "Open " + p.title);
        if (k > 0) {
          btn.setAttribute("aria-hidden", "true");
          btn.tabIndex = -1;
        }

        if (p.preview) {
          const v = document.createElement("video");
          v.src = p.preview;
          v.poster = p.poster || "";
          v.muted = true;
          v.loop = true;
          v.playsInline = true;
          v.preload = "metadata";
          v.setAttribute("controlsList", "nodownload");
          v.disablePictureInPicture = true;
          v.setAttribute("aria-hidden", "true");
          v.addEventListener("contextmenu", (e) => e.preventDefault());
          btn.appendChild(v);
          reelVideos.push(v);
        } else {
          const img = document.createElement("img");
          img.src = p.poster;
          img.alt = k === 0 ? p.title : "";
          img.loading = "lazy";
          btn.appendChild(img);
        }

        btn.addEventListener("click", () => openProjectDialog(p, btn));
        track.appendChild(btn);
      });
    }

    if (reducedMotion) {
      reel.classList.add("is-manual");
      if (pauseBtn) {
        pauseBtn.hidden = true;
      }
    }

    // Play only while reel is in view and not paused
    let reelInView = true;
    function syncReelVideos() {
      const isPaused = reel.classList.contains("paused") || reducedMotion;
      reelVideos.forEach((v) => {
        if (reelInView && !isPaused) {
          v.play().catch(() => {});
        } else {
          v.pause();
        }
      });
    }

    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver(
        (entries) => {
          reelInView = entries[0].isIntersecting;
          syncReelVideos();
        },
        { threshold: 0.1 }
      );
      io.observe(reel);
    }

    if (pauseBtn && !reducedMotion) {
      pauseBtn.addEventListener("click", () => {
        const on = reel.classList.toggle("paused");
        pauseBtn.setAttribute("aria-pressed", String(on));
        pauseBtn.textContent = on ? "Play reel" : "Pause reel";
        syncReelVideos();
      });
    }

    // Touch swipe support for the reel
    let touchStartX = 0;
    let startScrollLeft = 0;
    reel.addEventListener(
      "touchstart",
      (e) => {
        if (!e.touches.length) return;
        reel.classList.add("is-manual");
        touchStartX = e.touches[0].clientX;
        startScrollLeft = reel.scrollLeft;
      },
      { passive: true }
    );

    reel.addEventListener(
      "touchmove",
      (e) => {
        if (!e.touches.length) return;
        const dx = touchStartX - e.touches[0].clientX;
        reel.scrollLeft = startScrollLeft + dx;
      },
      { passive: true }
    );

    syncReelVideos();
  }

  // Selected work grid + category filters
  if (grid && projects.length) {
    projects.forEach((p) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "tile";
      btn.dataset.c = p.category;

      const media = document.createElement("div");
      media.className = "tile-media";
      const img = document.createElement("img");
      img.src = p.poster;
      img.alt = p.title;
      img.loading = "lazy";
      media.appendChild(img);

      const h3 = document.createElement("h3");
      h3.textContent = p.title;

      const small = document.createElement("small");
      small.textContent = p.type === "video" ? p.category + " / Video" : p.category;

      btn.append(media, h3, small);
      btn.addEventListener("click", () => openProjectDialog(p, btn));
      grid.appendChild(btn);
    });
  }

  if (filters && grid) {
    const categories = ["All", "Motion", "Video Editing", "Live Production", "Digital"];
    categories.forEach((cat, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "f";
      btn.textContent = cat;
      btn.setAttribute("aria-pressed", String(idx === 0));
      btn.addEventListener("click", () => {
        Array.from(filters.children).forEach((x) => {
          x.setAttribute("aria-pressed", String(x === btn));
        });
        Array.from(grid.children).forEach((tile) => {
          tile.hidden = idx !== 0 && tile.dataset.c !== cat;
        });
      });
      filters.appendChild(btn);
    });
  }

  // Experience timeline
  if (timelineList && timelineItems.length) {
    timelineItems.forEach((item) => {
      const li = document.createElement("li");
      li.textContent = item;
      timelineList.appendChild(li);
    });
  }

  // Copy email button
  if (copyBtn) {
    copyBtn.addEventListener("click", () => {
      const email = "giljmenoza@gmail.com";
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(email).then(
          () => {
            copyBtn.textContent = "Email copied";
            setTimeout(() => {
              copyBtn.textContent = "Copy email";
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

  // Mailto contact form
  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = ($("n") && $("n").value.trim()) || "";
      const need = ($("w") && $("w").value.trim()) || "";
      const msg = ($("m") && $("m").value.trim()) || "";
      const body = "Name: " + name + "\nProject: " + need + "\n\n" + msg;
      window.location.href =
        "mailto:giljmenoza@gmail.com?subject=Project%20inquiry&body=" +
        encodeURIComponent(body);
    });
  }
})();
