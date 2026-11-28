// =============================================
// Job Hunter — Popup Logic
// =============================================

// ── Portal configs (for UI display) ──
const PORTALS = [
  { name: "LinkedIn",    logo: "💼", color: "#0A66C2" },
  { name: "Indeed",      logo: "🔍", color: "#003A9B" },
  { name: "Glassdoor",   logo: "🚪", color: "#0CAA41" },
  { name: "Naukri",      logo: "📌", color: "#FF7555" },
  { name: "Internshala", logo: "🎓", color: "#008BCA" },
  { name: "Wellfound",   logo: "🚀", color: "#1A1A2E" },
  { name: "Monster",     logo: "👹", color: "#6E00FF" },
  { name: "Shine",       logo: "✨", color: "#F7941D" },
  { name: "Instahyre",   logo: "⚡", color: "#4F46E5" },
  { name: "Foundit",     logo: "🔎", color: "#E31837" }
];

const PORTAL_MAP = Object.fromEntries(PORTALS.map(p => [p.name, p]));

// ── Date formatting ──
function formatDate(iso) {
  const d = new Date(iso);
  return d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

function timeAgo(iso) {
  const diff = Date.now() - new Date(iso).getTime();
  const days = Math.floor(diff / 86400000);
  if (days === 0) return "Today";
  if (days === 1) return "Yesterday";
  if (days < 7) return `${days}d ago`;
  return formatDate(iso);
}

// ── Messaging ──
async function msg(payload) {
  return chrome.runtime.sendMessage(payload);
}

// ── State ──
let allApps = [];
let currentFilter = "All";
let activeTab = "tracker";

// ── Load & Render All Data ──
async function loadAll() {
  const [statsRes, appsRes] = await Promise.all([
    msg({ type: "GET_STATS" }),
    msg({ type: "GET_APPLICATIONS" })
  ]);

  allApps = appsRes.data || [];

  renderStats(statsRes.data || {});
  renderApps();
  renderPortals();
}

// ── Stats ──
function renderStats(stats) {
  document.getElementById("stat-total").textContent = stats.total || 0;
  document.getElementById("stat-week").textContent = stats.thisWeek || 0;
  document.getElementById("stat-interview").textContent = (stats.byStatus && stats.byStatus["Interview"]) || 0;
  document.getElementById("stat-offer").textContent = (stats.byStatus && stats.byStatus["Offer"]) || 0;
  document.getElementById("total-badge").textContent = `${stats.total || 0} apps`;
}

// ── Applications ──
function renderApps() {
  const list = document.getElementById("app-list");
  const empty = document.getElementById("empty-apps");

  let apps = allApps;
  if (currentFilter !== "All") {
    apps = apps.filter(a => a.status === currentFilter);
  }

  // Remove old cards (keep empty state)
  list.querySelectorAll(".app-card").forEach(c => c.remove());

  if (apps.length === 0) {
    empty.style.display = "block";
    return;
  }
  empty.style.display = "none";

  apps.forEach(app => {
    const card = document.createElement("div");
    card.className = "app-card";
    card.dataset.id = app.id;
    const portalInfo = PORTAL_MAP[app.portal] || { color: "#00D4FF", logo: "💼" };
    card.style.setProperty("--card-color", portalInfo.color);

    card.innerHTML = `
      <div class="app-card-top">
        <div class="app-card-info">
          <div class="app-job-title" title="${escHtml(app.jobTitle)}">${escHtml(app.jobTitle)}</div>
          <div class="app-company">${escHtml(app.company)}</div>
        </div>
        <span class="app-portal-badge">${escHtml(app.portal)}</span>
      </div>
      <div class="app-card-bottom">
        <select class="status-select status-${app.status}" data-id="${app.id}">
          <option value="Applied" ${app.status === "Applied" ? "selected" : ""}>📤 Applied</option>
          <option value="Interview" ${app.status === "Interview" ? "selected" : ""}>🗓 Interview</option>
          <option value="Offer" ${app.status === "Offer" ? "selected" : ""}>🎉 Offer</option>
          <option value="Rejected" ${app.status === "Rejected" ? "selected" : ""}>❌ Rejected</option>
        </select>
        <span class="app-date">${timeAgo(app.appliedAt)}</span>
        <div class="app-actions">
          ${app.url ? `<button class="btn-icon" title="Open job" data-url="${escHtml(app.url)}">🔗</button>` : ""}
          <button class="btn-icon delete" title="Delete" data-delete-app="${app.id}">🗑</button>
        </div>
      </div>
    `;
    list.appendChild(card);
  });

  // Status change handler
  list.querySelectorAll(".status-select").forEach(sel => {
    sel.addEventListener("change", async (e) => {
      const id = e.target.dataset.id;
      const status = e.target.value;
      await msg({ type: "UPDATE_APPLICATION", id, updates: { status } });
      // Update class for color
      e.target.className = `status-select status-${status}`;
      const idx = allApps.findIndex(a => a.id === id);
      if (idx >= 0) allApps[idx].status = status;
      // Reload stats
      const statsRes = await msg({ type: "GET_STATS" });
      renderStats(statsRes.data || {});
    });
  });

  // Open URL
  list.querySelectorAll("[data-url]").forEach(btn => {
    btn.addEventListener("click", () => {
      chrome.tabs.create({ url: btn.dataset.url });
    });
  });

  // Delete app
  list.querySelectorAll("[data-delete-app]").forEach(btn => {
    btn.addEventListener("click", async () => {
      if (!window.confirm("Are you sure you want to delete this application?")) return;
      const id = btn.dataset.deleteApp;
      await msg({ type: "DELETE_APPLICATION", id });
      allApps = allApps.filter(a => a.id !== id);
      const statsRes = await msg({ type: "GET_STATS" });
      renderStats(statsRes.data || {});
      renderApps();
    });
  });
}

// ── Credentials ──
// ── Portals Tab ──
function renderPortals() {
  const grid = document.getElementById("portal-grid");
  grid.innerHTML = "";

  const appsByPortal = allApps.reduce((acc, a) => {
    acc[a.portal] = (acc[a.portal] || 0) + 1;
    return acc;
  }, {});

  PORTALS.forEach(p => {
    const count = appsByPortal[p.name] || 0;
    const card = document.createElement("div");
    card.className = "portal-card";
    card.innerHTML = `
      <span class="portal-icon">${p.logo}</span>
      <div class="portal-info">
        <div class="portal-name">${p.name}</div>
        <div class="portal-app-count">${count} application${count !== 1 ? "s" : ""}</div>
      </div>
    `;
    card.style.borderLeftColor = count > 0 ? p.color : "transparent";
    if (count > 0) {
      card.style.borderLeft = `3px solid ${p.color}`;
    }
    grid.appendChild(card);
  });
}

// ── Tab Switching ──
document.querySelectorAll(".tab").forEach(tab => {
  tab.addEventListener("click", () => {
    document.querySelectorAll(".tab").forEach(t => t.classList.remove("active"));
    document.querySelectorAll(".tab-content").forEach(c => c.classList.remove("active"));
    tab.classList.add("active");
    document.getElementById(`tab-content-${tab.dataset.tab}`).classList.add("active");
    activeTab = tab.dataset.tab;
  });
});

// ── Filter Buttons ──
document.querySelectorAll(".filter-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".filter-btn").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    currentFilter = btn.dataset.filter;
    renderApps();
  });
});

// ── Add Application Modal ──
const modalApp = document.getElementById("modal-app");
document.getElementById("btn-add-manual").addEventListener("click", () => {
  modalApp.classList.remove("hidden");
});
document.getElementById("close-modal-app").addEventListener("click", () => {
  modalApp.classList.add("hidden");
});
modalApp.addEventListener("click", e => {
  if (e.target === modalApp) modalApp.classList.add("hidden");
});

document.getElementById("btn-save-app").addEventListener("click", async () => {
  const title = document.getElementById("inp-job-title").value.trim();
  const company = document.getElementById("inp-company").value.trim();
  const portal = document.getElementById("inp-portal").value;
  const url = document.getElementById("inp-url").value.trim();
  const notes = document.getElementById("inp-notes").value.trim();

  if (!title || !company) {
    showPopupToast("Job title and company are required!", "error");
    return;
  }

  const portalInfo = PORTAL_MAP[portal] || { color: "#00D4FF" };
  const res = await msg({
    type: "LOG_APPLICATION",
    data: { portal, portalColor: portalInfo.color, jobTitle: title, company, url, notes }
  });

  if (res.success) {
    modalApp.classList.add("hidden");
    document.getElementById("inp-job-title").value = "";
    document.getElementById("inp-company").value = "";
    document.getElementById("inp-url").value = "";
    document.getElementById("inp-notes").value = "";
    showPopupToast("Application added!");
    await loadAll();
  }
});

// ── Popup Toast ──
function showPopupToast(message, type = "success") {
  const existing = document.getElementById("popup-toast");
  if (existing) existing.remove();

  const toast = document.createElement("div");
  toast.id = "popup-toast";
  Object.assign(toast.style, {
    position: "fixed",
    bottom: "12px",
    left: "50%",
    transform: "translateX(-50%)",
    background: type === "error" ? "rgba(239,68,68,0.95)" : "rgba(0,212,255,0.95)",
    color: type === "error" ? "#fff" : "#0F1628",
    padding: "8px 16px",
    borderRadius: "20px",
    fontSize: "12px",
    fontWeight: "600",
    zIndex: "9999",
    boxShadow: "0 4px 20px rgba(0,0,0,0.4)",
    animation: "toastFadeIn 0.2s ease",
    whiteSpace: "nowrap"
  });
  toast.textContent = message;

  if (!document.getElementById("popup-anim")) {
    const style = document.createElement("style");
    style.id = "popup-anim";
    style.textContent = `@keyframes toastFadeIn{from{opacity:0;transform:translateX(-50%) translateY(8px)}to{opacity:1;transform:translateX(-50%) translateY(0)}}`;
    document.head.appendChild(style);
  }

  document.body.appendChild(toast);
  setTimeout(() => toast.remove(), 2500);
}

// ── Utils ──
function escHtml(str) {
  if (!str) return "";
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// ── Init ──
loadAll();

const btnOpenDashboard = document.getElementById("btn-open-dashboard");
if (btnOpenDashboard) {
  btnOpenDashboard.addEventListener("click", () => {
    chrome.tabs.create({ url: chrome.runtime.getURL("popup/popup.html") });
  });
}
