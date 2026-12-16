# AZIAR FOURNITURE — PWA v0.1.1

## Publication GitHub Pages
1. Upload all files in this folder to the root of the repository.
2. In GitHub open Settings → Pages.
3. Under Build and deployment choose Deploy from a branch.
4. Choose branch `main` and folder `/(root)`, then Save.
5. Wait for the Pages deployment to finish. Open the URL shown in Settings → Pages.

## Current functions
- Arabic/French interface toggle.
- Local customer, project, material and payment records.
- Project price calculator with workshop overhead and selling margin based on selling price.
- Local JSON backup and restore.
- PWA manifest and service worker for installation/cache when served over HTTPS.

## Important limitations
- Records are stored in localStorage on the current browser/device only; there is no cloud database or cross-device synchronization.
- There is no real sign-in or multi-user authorization yet. Do not store real confidential customer or financial information on a shared/public device.
- The GitHub Pages site and repository are public when using a free public repository. The source code is visible to everyone.
- No verified cutting optimization (nesting), final cutting list, drawing analysis, 3D preview or production-ready PDF quotation is included yet.
- Review default prices and all calculations before relying on a quotation.
