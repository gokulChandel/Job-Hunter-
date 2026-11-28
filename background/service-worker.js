// =============================================
// Job Hunter — Background Service Worker
// =============================================

const DB_KEYS = {
  APPLICATIONS: "jh_applications"
};

chrome.runtime.onInstalled.addListener(() => {
  chrome.storage.local.remove("jh_credentials").catch(error => {
    console.error("Failed to remove legacy saved credentials:", error);
  });
});

// ── Helpers ──────────────────────────────────

async function getData(key) {
  return new Promise(resolve => {
    chrome.storage.local.get([key], result => resolve(result[key] || []));
  });
}

async function setData(key, value) {
  return new Promise(resolve => {
    chrome.storage.local.set({ [key]: value }, resolve);
  });
}

function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

// ── Badge counter ─────────────────────────────

async function updateBadge() {
  const apps = await getData(DB_KEYS.APPLICATIONS);
  const count = apps.length;
  chrome.action.setBadgeText({ text: count > 0 ? String(count) : "" });
  chrome.action.setBadgeBackgroundColor({ color: "#00D4FF" });
}

// ── Message Handler ───────────────────────────

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  handleMessage(message, sender).then(sendResponse);
  return true; // Keep channel open for async
});

async function handleMessage(message, sender) {
  switch (message.type) {

    // ─ Log Application ─
    case "LOG_APPLICATION": {
      const apps = await getData(DB_KEYS.APPLICATIONS);
      // Avoid duplicates (same URL logged within 5 minutes)
      const recent = apps.find(a => {
        const sameUrl = a.url === message.data.url;
        const withinWindow = Date.now() - new Date(a.appliedAt).getTime() < 5 * 60 * 1000;
        return sameUrl && withinWindow;
      });
      if (recent) return { success: true, duplicate: true };

      const newApp = {
        id: generateId(),
        ...message.data,
        status: "Applied",
        notes: "",
        appliedAt: new Date().toISOString()
      };
      apps.unshift(newApp); // newest first
      await setData(DB_KEYS.APPLICATIONS, apps);
      await updateBadge();

      // Show notification
      chrome.notifications.create({
        type: "basic",
        iconUrl: "icons/icon48.png",
        title: "✅ Application Logged!",
        message: `${message.data.jobTitle || "Job"} at ${message.data.company || message.data.portal} tracked.`
      });

      return { success: true, app: newApp };
    }

    // ─ Get Applications ─
    case "GET_APPLICATIONS": {
      const apps = await getData(DB_KEYS.APPLICATIONS);
      return { success: true, data: apps };
    }

    // ─ Update Application Status ─
    case "UPDATE_APPLICATION": {
      let apps = await getData(DB_KEYS.APPLICATIONS);
      const idx = apps.findIndex(a => a.id === message.id);
      if (idx >= 0) {
        apps[idx] = { ...apps[idx], ...message.updates, updatedAt: new Date().toISOString() };
        await setData(DB_KEYS.APPLICATIONS, apps);
        return { success: true };
      }
      return { success: false, error: "Not found" };
    }

    // ─ Delete Application ─
    case "DELETE_APPLICATION": {
      let apps = await getData(DB_KEYS.APPLICATIONS);
      apps = apps.filter(a => a.id !== message.id);
      await setData(DB_KEYS.APPLICATIONS, apps);
      await updateBadge();
      return { success: true };
    }

    // ─ Get Stats ─
    case "GET_STATS": {
      const apps = await getData(DB_KEYS.APPLICATIONS);
      const now = Date.now();
      const oneWeek = 7 * 24 * 60 * 60 * 1000;
      const thisWeek = apps.filter(a => now - new Date(a.appliedAt).getTime() < oneWeek).length;
      const byStatus = apps.reduce((acc, a) => {
        acc[a.status] = (acc[a.status] || 0) + 1;
        return acc;
      }, {});
      const portals = [...new Set(apps.map(a => a.portal))];
      return {
        success: true,
        data: {
          total: apps.length,
          thisWeek,
          byStatus,
          portalsUsed: portals.length
        }
      };
    }

    default:
      return { success: false, error: "Unknown message type" };
  }
}

// Initialize badge on startup
updateBadge();
