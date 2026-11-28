// =============================================
// Job Hunter — Content Script (Detector)
// Runs on all supported job portal pages
// =============================================

(function () {
  "use strict";

  // ── Portal Definitions (inline, no module import needed) ──
  const JOB_PORTALS = [
    {
      name: "LinkedIn", color: "#0A66C2", logo: "💼",
      domains: ["linkedin.com"],
      applyButtonPatterns: [/easy apply/i, /apply now/i],
      applyButtonSelectors: [".jobs-apply-button", "button.artdeco-button--primary"],
      jobTitleSelectors: [".job-details-jobs-unified-top-card__job-title h1", ".jobs-unified-top-card__job-title", "h1.t-24"],
      companySelectors: [".job-details-jobs-unified-top-card__company-name", ".jobs-unified-top-card__company-name a"]
    },
    {
      name: "Indeed", color: "#003A9B", logo: "🔍",
      domains: ["indeed.com"],
      applyButtonPatterns: [/apply now/i, /apply on employer site/i, /easy apply/i],
      applyButtonSelectors: ["#indeedApplyButton", ".ia-IndeedApplyButton", "button[id*='apply']"],
      jobTitleSelectors: ["h1.jobsearch-JobInfoHeader-title", '[data-testid="jobsearch-JobInfoHeader-title"]'],
      companySelectors: ['[data-testid="inlineHeader-companyName"]']
    },
    {
      name: "Glassdoor", color: "#0CAA41", logo: "🚪",
      domains: ["glassdoor.com"],
      applyButtonPatterns: [/apply now/i, /easy apply/i],
      applyButtonSelectors: ["[data-test='applyButton']", ".EasyApplyButton"],
      jobTitleSelectors: ["[data-test='job-title']"],
      companySelectors: ["[data-test='employer-name']"]
    },
    {
      name: "Naukri", color: "#FF7555", logo: "📌",
      domains: ["naukri.com"],
      applyButtonPatterns: [/apply/i],
      applyButtonSelectors: [".apply-button", "#apply-button", "button.applyBtn"],
      jobTitleSelectors: [".jd-header-title", "h1.jd-header-title"],
      companySelectors: [".jd-header-comp-name"]
    },
    {
      name: "Internshala", color: "#008BCA", logo: "🎓",
      domains: ["internshala.com"],
      applyButtonPatterns: [/apply now/i, /apply/i],
      applyButtonSelectors: ["#apply_now_btn", ".apply_now_btn"],
      jobTitleSelectors: [".profile_on_detail_page"],
      companySelectors: [".company_name"]
    },
    {
      name: "Wellfound", color: "#1A1A2E", logo: "🚀",
      domains: ["wellfound.com", "angel.co"],
      applyButtonPatterns: [/apply/i],
      applyButtonSelectors: ["[data-test='JobListingApplyButton']"],
      jobTitleSelectors: ["h1.title"],
      companySelectors: [".company-name"]
    },
    {
      name: "Monster", color: "#6E00FF", logo: "👹",
      domains: ["monster.com"],
      applyButtonPatterns: [/apply/i],
      applyButtonSelectors: ["#applyButton"],
      jobTitleSelectors: ["h1.title"],
      companySelectors: [".name"]
    },
    {
      name: "Shine", color: "#F7941D", logo: "✨",
      domains: ["shine.com"],
      applyButtonPatterns: [/apply/i],
      applyButtonSelectors: [".apply-now-btn"],
      jobTitleSelectors: ["h1.job-title"],
      companySelectors: [".company-name"]
    },
    {
      name: "Instahyre", color: "#4F46E5", logo: "⚡",
      domains: ["instahyre.com"],
      applyButtonPatterns: [/apply/i, /express interest/i],
      applyButtonSelectors: [".apply-button"],
      jobTitleSelectors: ["h1"],
      companySelectors: [".company-name"]
    },
    {
      name: "Foundit", color: "#E31837", logo: "🔎",
      domains: ["foundit.in"],
      applyButtonPatterns: [/apply/i],
      applyButtonSelectors: [".apply-btn"],
      jobTitleSelectors: ["h1.job-title"],
      companySelectors: [".company-name"]
    }
  ];

  // ── Get current portal ──
  function getCurrentPortal() {
    const hostname = window.location.hostname.toLowerCase().replace("www.", "");
    const pathname = window.location.pathname.toLowerCase();
    
    // Check known portals first
    const knownPortal = JOB_PORTALS.find(p => p.domains.some(d => hostname.includes(d)));
    if (knownPortal) return knownPortal;

    // Heuristics for generic career sites
    const isCareerSite = 
      hostname.includes("greenhouse.io") || 
      hostname.includes("lever.co") || 
      hostname.includes("workday.com") || 
      hostname.includes("ashbyhq.com") || 
      hostname.includes("bamboohr.com") ||
      hostname.includes("workable.com") ||
      hostname.includes("careers.") ||
      hostname.includes("jobs.") ||
      pathname.includes("/career") || 
      pathname.includes("/job");

    if (isCareerSite) {
      // Create a generic config for this company
      let companyName = hostname.split(".")[0];
      if (companyName === "careers" || companyName === "jobs") {
        companyName = hostname.split(".")[1] || "Company";
      }
      companyName = companyName.charAt(0).toUpperCase() + companyName.slice(1);

      return {
        name: companyName,
        color: "#10B981", // generic green
        logo: "🏢",
        domains: [hostname],
        applyButtonPatterns: [/apply/i, /submit application/i, /submit/i],
        applyButtonSelectors: ["button[type='submit']", "[data-ui='apply-button']", ".apply-btn", "#apply-button", "button.apply"],
        jobTitleSelectors: ["h1", ".job-title", "h2.title", ".posting-headline h2"],
        companySelectors: [".company-name", ".employer-name"]
      };
    }

    return null;
  }

  // ── DOM helpers ──
  function findFirst(selectors) {
    for (const sel of selectors) {
      try {
        const el = document.querySelector(sel);
        if (el) return el;
      } catch (_) {}
    }
    return null;
  }

  function getTextFrom(selectors) {
    const el = findFirst(selectors);
    return el ? el.textContent.trim() : "";
  }

  // ── Overlay UI (toast) ──
  let overlayEl = null;
  function showToast(message, type = "success") {
    if (overlayEl) overlayEl.remove();
    overlayEl = document.createElement("div");
    overlayEl.id = "jh-toast";
    overlayEl.innerHTML = `
      <div class="jh-toast-inner">
        <span class="jh-toast-icon">${type === "success" ? "✅" : "💾"}</span>
        <span class="jh-toast-msg">${message}</span>
        <button class="jh-toast-close" onclick="this.parentElement.parentElement.remove()">✕</button>
      </div>
    `;
    Object.assign(overlayEl.style, {
      position: "fixed",
      bottom: "24px",
      right: "24px",
      zIndex: "2147483647",
      fontFamily: "'Segoe UI', sans-serif",
      animation: "jhSlideIn 0.3s ease"
    });
    const inner = overlayEl.querySelector(".jh-toast-inner");
    Object.assign(inner.style, {
      background: "linear-gradient(135deg, #0F1628, #1a2340)",
      border: "1px solid rgba(0,212,255,0.3)",
      borderRadius: "14px",
      padding: "14px 18px",
      display: "flex",
      alignItems: "center",
      gap: "10px",
      boxShadow: "0 8px 32px rgba(0,0,0,0.4)",
      color: "#fff",
      fontSize: "14px",
      maxWidth: "320px"
    });
    overlayEl.querySelector(".jh-toast-close").style.cssText =
      "background:none;border:none;color:#888;cursor:pointer;font-size:16px;margin-left:8px;padding:0;line-height:1;";
    // Add keyframe style
    if (!document.getElementById("jh-style")) {
      const style = document.createElement("style");
      style.id = "jh-style";
      style.textContent = `@keyframes jhSlideIn{from{transform:translateX(110%);opacity:0}to{transform:translateX(0);opacity:1}}`;
      document.head.appendChild(style);
    }
    document.body.appendChild(overlayEl);
    setTimeout(() => overlayEl?.remove(), 5000);
  }

  // ── Job Apply Detection ──
  let applyLogged = false;
  function watchApplyButtons(portal) {
    function isApplyButton(el) {
      const text = el.textContent.trim();
      return portal.applyButtonPatterns.some(p => p.test(text));
    }

    function logApplication() {
      if (applyLogged) return;
      applyLogged = true;

      const jobTitle = getTextFrom(portal.jobTitleSelectors) || document.title.split("|")[0].trim() || "Unknown Role";
      const company = getTextFrom(portal.companySelectors) || portal.name;

      chrome.runtime.sendMessage({
        type: "LOG_APPLICATION",
        data: {
          portal: portal.name,
          portalColor: portal.color,
          jobTitle,
          company,
          url: window.location.href
        }
      }).then(res => {
        if (res.success && !res.duplicate) {
          showToast(`📋 Application logged: ${jobTitle} at ${company}`);
        }
      });

      // Reset after 10s so user can apply to another job on same page
      setTimeout(() => { applyLogged = false; }, 10000);
    }

    // Click listener on apply buttons
    document.addEventListener("click", (e) => {
      const btn = e.target.closest("button, a, [role='button']");
      if (!btn) return;
      if (isApplyButton(btn)) {
        setTimeout(logApplication, 800); // small delay for SPA navigation
        return;
      }
      // Also check portal-specific selectors
      for (const sel of portal.applyButtonSelectors) {
        try {
          if (btn.matches(sel)) {
            setTimeout(logApplication, 800);
            return;
          }
        } catch (_) {}
      }
    }, true);
  }

  // ── Manual Log Button ──
  function injectManualLogButton(portal) {
    if (document.getElementById("jh-manual-btn")) return;
    const btn = document.createElement("button");
    btn.id = "jh-manual-btn";
    btn.title = "Log this job with Job Hunter";
    btn.innerHTML = `💼`;
    Object.assign(btn.style, {
      position: "fixed",
      bottom: "80px",
      right: "20px",
      zIndex: "2147483646",
      width: "48px",
      height: "48px",
      borderRadius: "50%",
      background: "linear-gradient(135deg, #00D4FF, #0066aa)",
      border: "none",
      boxShadow: "0 4px 20px rgba(0,212,255,0.4)",
      cursor: "pointer",
      fontSize: "22px",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      transition: "transform 0.2s, box-shadow 0.2s"
    });
    btn.onmouseenter = () => {
      btn.style.transform = "scale(1.1)";
      btn.style.boxShadow = "0 6px 28px rgba(0,212,255,0.6)";
    };
    btn.onmouseleave = () => {
      btn.style.transform = "scale(1)";
      btn.style.boxShadow = "0 4px 20px rgba(0,212,255,0.4)";
    };
    btn.onclick = () => {
      const jobTitle = getTextFrom(portal.jobTitleSelectors) || document.title.split("|")[0].trim() || "Unknown Role";
      const company = getTextFrom(portal.companySelectors) || portal.name;
      chrome.runtime.sendMessage({
        type: "LOG_APPLICATION",
        data: {
          portal: portal.name,
          portalColor: portal.color,
          jobTitle,
          company,
          url: window.location.href
        }
      }).then(res => {
        if (res.success) {
          showToast(res.duplicate ? "Already logged!" : `📋 Logged: ${jobTitle}`);
        }
      });
    };
    document.body.appendChild(btn);
  }

  // ── Initialize ──
  function init() {
    const portal = getCurrentPortal();
    if (!portal) return;

    watchApplyButtons(portal);

    // Inject manual button after page load
    if (document.readyState === "complete") {
      injectManualLogButton(portal);
    } else {
      window.addEventListener("load", () => injectManualLogButton(portal));
    }

    // Re-inject on SPA navigation
    let lastUrl = location.href;
    new MutationObserver(() => {
      if (location.href !== lastUrl) {
        lastUrl = location.href;
        applyLogged = false;
        setTimeout(() => injectManualLogButton(portal), 1500);
      }
    }).observe(document.body, { childList: true, subtree: true });
  }

  init();
})();
