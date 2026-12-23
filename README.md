# NADPO AI Command Centre — V2.0

A mobile-first, local-first business dashboard for NADPO ENTERPRISES LIMITED.

## Files
- `index.html` — application
- `manifest.json` — installable web app metadata
- `service-worker.js` — offline app-shell cache
- `icon.svg` — application icon
- `business-suite.js` — local agents and business documents
- `auth.js` — local device lock and passkey interface
- `nadpo-bot.js` — voice-enabled command helper

## Enable free GitHub Pages hosting
1. Open the repository on GitHub.
2. Select **Settings** → **Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**.
4. Select branch **main** and folder **/(root)**, then press **Save**.
5. Wait for GitHub Pages to publish the site.

Expected site address:
https://mostzumani-hash.github.io/nadpo-ai-command-centre/

## Install on Android
Open the published HTTPS address in Chrome, tap the three-dot menu, then choose **Install app** or **Add to Home screen**.

## Important
- First open the site while online so the service worker can cache the app shell.
- The app stores records in this browser's local storage. Export backups regularly.
- Records saved in a local `file://` copy do not automatically move to the GitHub Pages website.
- Internet research buttons open external websites; the app does not scrape search results.
- Reasoning and quantum demonstrations are educational/local simulations, not a connected AI model, quantum computer, autonomous agent, or self-modifying system.
- No paid API is required.
- V2.0 includes a glass-style interface, animated SVG atmosphere panels, settings, Purchase Orders, Delivery Notes and QR-encoded document reference IDs.
- Device biometric verification is handled by the browser and phone passkey system; it may use fingerprint, face recognition or screen lock depending on device support. It is not a server-verified identity system.
- The “Hello Nadpo” voice wake phrase uses browser speech recognition and still requires device biometric confirmation; it does not identify the speaker's voice.
- QR codes carry a document reference and local verification code only. They do not connect to an online authenticity registry.
