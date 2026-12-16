# AZIAR FOURNITURE — Dressing Cost DZ PWA v0.3

## Added in v0.3
- Automatic unique project reference (AZ-YYYY-0001 sequence).
- Project delivery date.
- Project details page reachable from each project row.
- Multiple furniture items inside one project.
- Per-item fields for dimensions, sections, drawers and shelves.
- Multiple drawing/file attachments per project: images, PDF, DXF, DWG, STEP/STP, STL and SVG.
- Attachments are stored in the browser's IndexedDB on the current device; project metadata remains in localStorage.
- Existing v0.2 project records are retained and receive a generated reference when first opened.

## Publish
Upload/replace the files in the root of the GitHub Pages repository. Keep all six app files together. After deployment, refresh the browser and, if necessary, clear the old site cache or reload once after the service worker updates.

## Important limitations
- This remains a front-end prototype; there is no server database, login, roles, multi-device synchronization, cloud backup, or secure financial-data isolation.
- CAD files are stored as attachments for download; the app does not yet parse or render CAD geometry.
- Drawings are not analyzed automatically. Dimensions must be entered and checked by the user. No cutting list or final manufacturing dimensions are inferred from an unscaled image.
- Browser-local attachments and data are device/browser-specific. Export/restore currently covers the app's JSON data; attachment binaries are not included in that JSON backup.
- GitHub Pages files are public when the repository is public. Do not use confidential customer or financial data until a secure backend and access controls are implemented.
