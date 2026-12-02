# Belly Coach — 15-Minute Daily Guide

A hands-free 15-minute daily core routine Progressive Web App (PWA) with automatic timers, audio cues, spoken guidance (Web Speech API), EN/FR instructions, and offline support.

## Connecting & Deploying to GitHub Pages

1. **Connect this repository to your existing GitHub repo** (replace the URL with your repo URL):

   ```bash
   git remote add origin https://github.com/<username>/<repo-name>.git
   git push -u origin main
   ```

   *(If the GitHub repository already contains an initial commit such as a `README.md`, pull and merge it first or force-push if you want to replace it: `git pull origin main --allow-unrelated-histories` then `git push -u origin main`.)*

2. **Enable GitHub Pages**:
   - Open your repository on GitHub.
   - Go to **Settings → Pages**.
   - Under **Build and deployment → Source**, choose **GitHub Actions**.
   - Every push to `main` will automatically build and publish the site at `https://<username>.github.io/<repo-name>/`.

## Installing on Android (Samsung Galaxy A36 / Chrome)

Because this is a Progressive Web App (PWA), it installs directly from Chrome without needing an `.apk` file or Play Store access:

1. Open the published HTTPS URL in **Google Chrome** on the phone.
2. Tap the **⋮** menu (top right) → **Add to Home screen** → **Install app** (or tap the install banner if shown).
3. Launch **Belly Coach** from your home screen — it opens full-screen like a native app and works offline.

## Local Development

```bash
yarn install
yarn dev
```

To create a production build:

```bash
yarn build
yarn preview
```
