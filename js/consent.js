(function () {
  // Google Analytics 4 Measurement ID for https://gjmenoza2.github.io
  const GA_MEASUREMENT_ID = "G-79WM1D08BK";
  const STORAGE_KEY = "gj_cookie_consent";

  function isConfiguredId(id) {
    return typeof id === "string" && /^G-[A-Z0-9]+$/i.test(id) && id !== "G-XXXXXXXXXX";
  }

  function clearAnalyticsCookies() {
    const names = document.cookie
      .split(";")
      .map((c) => c.trim().split("=")[0])
      .filter((n) => n === "_ga" || n.indexOf("_ga_") === 0 || n === "_gid");
    const hostParts = window.location.hostname.split(".");
    const domains = ["", window.location.hostname];
    if (hostParts.length >= 2) {
      domains.push("." + hostParts.slice(-2).join("."));
    }
    names.forEach((name) => {
      domains.forEach((domain) => {
        document.cookie =
          name +
          "=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/" +
          (domain ? "; domain=" + domain : "");
      });
    });
  }

  function loadGA4() {
    if (!isConfiguredId(GA_MEASUREMENT_ID)) return;
    window["ga-disable-" + GA_MEASUREMENT_ID] = false;
    if (document.getElementById("ga4-script")) return;

    window.dataLayer = window.dataLayer || [];
    function gtag() {
      window.dataLayer.push(arguments);
    }
    window.gtag = gtag;
    gtag("js", new Date());
    gtag("config", GA_MEASUREMENT_ID, { anonymize_ip: true });

    const s = document.createElement("script");
    s.id = "ga4-script";
    s.async = true;
    s.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(GA_MEASUREMENT_ID);
    document.head.appendChild(s);
  }

  function disableGA4() {
    if (isConfiguredId(GA_MEASUREMENT_ID)) {
      window["ga-disable-" + GA_MEASUREMENT_ID] = true;
    }
    clearAnalyticsCookies();
  }

  function getChoice() {
    try {
      return window.localStorage.getItem(STORAGE_KEY);
    } catch (_) {
      return null;
    }
  }

  function setChoice(value) {
    try {
      window.localStorage.setItem(STORAGE_KEY, value);
    } catch (_) {
      // Ignore storage errors (e.g. strict private browsing)
    }
  }

  function removeBanner() {
    const existing = document.getElementById("cookie-banner");
    if (existing) existing.remove();
  }

  function showBanner() {
    removeBanner();
    const banner = document.createElement("div");
    banner.id = "cookie-banner";
    banner.className = "cookie-banner";
    banner.setAttribute("role", "region");
    banner.setAttribute("aria-label", "Cookie consent");

    const text = document.createElement("p");
    text.className = "cookie-banner-text";
    text.appendChild(
      document.createTextNode(
        "This site uses optional Google Analytics 4 cookies to count visits and see which projects get viewed. Analytics only loads if you accept. "
      )
    );
    const link = document.createElement("a");
    link.href = "cookies.html";
    link.textContent = "Read Cookie Policy";
    text.appendChild(link);
    text.appendChild(document.createTextNode("."));

    const actions = document.createElement("div");
    actions.className = "cookie-banner-actions";

    const declineBtn = document.createElement("button");
    declineBtn.type = "button";
    declineBtn.className = "pill";
    declineBtn.textContent = "Decline";
    declineBtn.addEventListener("click", () => {
      setChoice("declined");
      disableGA4();
      removeBanner();
    });

    const acceptBtn = document.createElement("button");
    acceptBtn.type = "button";
    acceptBtn.className = "btn";
    acceptBtn.textContent = "Accept analytics";
    acceptBtn.addEventListener("click", () => {
      setChoice("accepted");
      loadGA4();
      removeBanner();
    });

    actions.append(declineBtn, acceptBtn);
    banner.append(text, actions);
    document.body.appendChild(banner);
  }

  // Bind footer "Cookie settings" links on all pages
  document.querySelectorAll("[data-cookie-settings]").forEach((el) => {
    el.addEventListener("click", (e) => {
      e.preventDefault();
      showBanner();
      const firstBtn = document.querySelector("#cookie-banner button");
      if (firstBtn) firstBtn.focus();
    });
  });

  const choice = getChoice();
  if (choice === "accepted") {
    loadGA4();
  } else if (choice === "declined") {
    disableGA4();
  } else {
    showBanner();
  }
})();
