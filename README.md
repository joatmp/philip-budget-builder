# PHILIP BUDGET BUILDER

A small, mobile-first monthly budget web app with a Windows-style GUI.  
Brand colors: red, blue, yellow, white, black. Income prefilled with ₱10,000 and realistic default allocations.

Contents
- index.html
- styles.css
- app.js
- README.md
- LICENSE (MIT)
- package.json
- create-zip.sh
- .github/workflows/pages.yml

Quick start (local)
1. Clone or download this folder.
2. Open `index.html` in your browser.

Create a ZIP (locally)
- Make sure you have zip installed (Linux/macOS). Then:
  ./create-zip.sh
- Or via npm:
  npm run zip

Create a GitHub repo and deploy to GitHub Pages (recommended)
1. Create a new repository on GitHub (e.g. `philip-budget-builder`).
2. From your project folder:
   git init
   git add .
   git commit -m "Initial commit — PHILIP BUDGET BUILDER"
   git branch -M main
   git remote add origin https://github.com/yourusername/philip-budget-builder.git
   git push -u origin main
3. The included GitHub Actions workflow (.github/workflows/pages.yml) will run on push to `main` and deploy the site to GitHub Pages automatically.
4. Wait a minute, then visit https://yourusername.github.io/philip-budget-builder/

Notes about the GitHub Actions workflow
- Uses the official Pages actions to upload the repository content and deploy to Pages.
- Permissions required: pages: write, contents: read (the workflow includes these).
- If your repo is under an organization, GitHub admins or Pages settings may require explicit permissions.

Optional enhancements
- Add a pie chart (Chart.js) for visual breakdown.
- Add localized currency formatting or multiple currencies.
- Add CI checks, linting, or a test step for future changes.
- Add a small backend for cross-device sync.

If you want, I can:
- Create the GitHub repo for you (I can draft the repo content and push if you give me the repo URL and permissions), or
- Add a Chart.js pie chart and update the UI to include a printable summary page.