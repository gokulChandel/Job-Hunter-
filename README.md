# Job Hunter

Job Hunter is a Manifest V3 browser extension for tracking job applications. It uses the browser extension APIs; this repository does not include a web app, backend, or build step.

## Features

- Tracks applications and lets you update their status from the extension popup.
- Detects supported job portals and provides application logging controls.
- Supports LinkedIn, Indeed, Glassdoor, Naukri, Internshala, Wellfound, Monster, Shine, Instahyre, and Foundit. Portal selectors may change as those sites are updated.

## Install locally (Chrome/Chromium)

1. Download or clone this repository.
2. Open `chrome://extensions` in Chrome.
3. Turn on **Developer mode**.
4. Choose **Load unpacked** and select the project folder containing `manifest.json`.
5. Pin **Job Hunter** from the extensions menu if you want quick access.

## Data and security

- Application records are stored in `chrome.storage.local`; there is no server or account sync in this project.
- Job Hunter does not collect, save, or display login credentials.
- The manifest grants access to all sites (`<all_urls>`). The extension uses this broad permission for content-script matching; review and narrow it before distributing the extension.
- Before publishing, do not add API keys, passwords, tokens, or personal data to source files, commits, or screenshots. If a real secret was ever committed, remove it from the repository history and rotate it; deleting it in a later commit is not sufficient.
- Updating the extension removes legacy saved credentials from earlier versions.

## Project structure

```text
.
├── manifest.json
├── background/
│   └── service-worker.js
├── content/
│   └── detector.js
├── popup/
│   ├── popup.html
│   ├── popup.css
│   └── popup.js
├── utils/
│   └── portals.js
└── icons/
    ├── icon16.png
    ├── icon48.png
    └── icon128.png
```

## GitHub and Vercel

This repository is a browser extension, not a website. **Vercel cannot deploy or install it as a browser extension**, and there is no Vercel configuration or build command here. You can publish the source on GitHub and load the project folder in Chrome as described above. For wider distribution, package and submit it to the Chrome Web Store. A Vercel deployment would only make sense for a separate landing page or web app.
