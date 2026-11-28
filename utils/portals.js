// Known job portals — patterns used for application detection
const JOB_PORTALS = [
  {
    name: "LinkedIn",
    color: "#0A66C2",
    logo: "💼",
    domains: ["linkedin.com"],
    applyButtonPatterns: [
      /easy apply/i,
      /apply now/i,
      /apply on company site/i
    ],
    applyButtonSelectors: [
      ".jobs-apply-button",
      '[data-control-name="jobdetails_topcard_inapply"]',
      "button.artdeco-button--primary"
    ],
    jobTitleSelectors: [
      ".job-details-jobs-unified-top-card__job-title h1",
      ".jobs-unified-top-card__job-title",
      "h1.t-24"
    ],
    companySelectors: [
      ".job-details-jobs-unified-top-card__company-name",
      ".jobs-unified-top-card__company-name a"
    ]
  },
  {
    name: "Indeed",
    color: "#003A9B",
    logo: "🔍",
    domains: ["indeed.com"],
    applyButtonPatterns: [/apply now/i, /apply on employer site/i, /easy apply/i],
    applyButtonSelectors: [
      "#indeedApplyButton",
      ".ia-IndeedApplyButton",
      "button[id*='apply']"
    ],
    jobTitleSelectors: [
      ".jobsearch-JobInfoHeader-title",
      "h1.jobsearch-JobInfoHeader-title",
      '[data-testid="jobsearch-JobInfoHeader-title"]'
    ],
    companySelectors: [
      '[data-testid="inlineHeader-companyName"]',
      ".jobsearch-InlineCompanyRating-companyName"
    ]
  },
  {
    name: "Glassdoor",
    color: "#0CAA41",
    logo: "🚪",
    domains: ["glassdoor.com"],
    applyButtonPatterns: [/apply now/i, /easy apply/i],
    applyButtonSelectors: [
      "[data-test='applyButton']",
      "button.applyButton",
      ".EasyApplyButton"
    ],
    jobTitleSelectors: ["[data-test='job-title']", "h1.job-title"],
    companySelectors: ["[data-test='employer-name']", ".employer-name"]
  },
  {
    name: "Naukri",
    color: "#FF7555",
    logo: "📌",
    domains: ["naukri.com"],
    applyButtonPatterns: [/apply/i, /apply now/i],
    applyButtonSelectors: [
      ".apply-button",
      "#apply-button",
      "button.applyBtn",
      ".nI-gNb-applyButton__container button"
    ],
    jobTitleSelectors: [
      ".jd-header-title",
      "h1.jd-header-title",
      ".job-tittle h1"
    ],
    companySelectors: [".jd-header-comp-name", ".company-name"]
  },
  {
    name: "Internshala",
    color: "#008BCA",
    logo: "🎓",
    domains: ["internshala.com"],
    applyButtonPatterns: [/apply now/i, /apply/i],
    applyButtonSelectors: [
      "#apply_now_btn",
      ".apply_now_btn",
      "button.apply-btn"
    ],
    jobTitleSelectors: [".profile_on_detail_page", "h1.profile"],
    companySelectors: [".company_name", ".heading_4_5"]
  },
  {
    name: "Wellfound",
    color: "#1A1A2E",
    logo: "🚀",
    domains: ["wellfound.com", "angel.co"],
    applyButtonPatterns: [/apply/i, /request intro/i],
    applyButtonSelectors: [
      "[data-test='JobListingApplyButton']",
      "button.apply-button"
    ],
    jobTitleSelectors: ["h1.title", ".job-name"],
    companySelectors: [".company-name", "a.company-link"]
  },
  {
    name: "Monster",
    color: "#6E00FF",
    logo: "👹",
    domains: ["monster.com"],
    applyButtonPatterns: [/apply/i, /apply now/i],
    applyButtonSelectors: ["#applyButton", ".apply-btn"],
    jobTitleSelectors: ["h1.title"],
    companySelectors: [".name"]
  },
  {
    name: "Shine",
    color: "#F7941D",
    logo: "✨",
    domains: ["shine.com"],
    applyButtonPatterns: [/apply/i],
    applyButtonSelectors: [".apply-now-btn", "#applyNowBtn"],
    jobTitleSelectors: ["h1.job-title"],
    companySelectors: [".company-name"]
  },
  {
    name: "Instahyre",
    color: "#4F46E5",
    logo: "⚡",
    domains: ["instahyre.com"],
    applyButtonPatterns: [/apply/i, /express interest/i],
    applyButtonSelectors: [".apply-button", "button[class*='apply']"],
    jobTitleSelectors: ["h1", ".job-title"],
    companySelectors: [".company-name"]
  },
  {
    name: "Foundit",
    color: "#E31837",
    logo: "🔎",
    domains: ["foundit.in"],
    applyButtonPatterns: [/apply/i],
    applyButtonSelectors: [".apply-btn", "#applyBtn"],
    jobTitleSelectors: ["h1.job-title"],
    companySelectors: [".company-name"]
  }
];

// Get portal config for the current page
function getCurrentPortal() {
  const hostname = window.location.hostname.replace("www.", "");
  return JOB_PORTALS.find(p =>
    p.domains.some(d => hostname.includes(d))
  ) || null;
}

function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

if (typeof module !== "undefined") {
  module.exports = { JOB_PORTALS, getCurrentPortal, generateId };
}
