# JARVIS PRIME 5.21.0 — 3D Viewer & Tool Suite

## 3D Viewer
- Fixed owner manifest button handling for `viewerTicket` actions: the 3D Viewer card now calls the same server-ticket flow as voice navigation instead of rendering a disabled button.
- Added center, grid, axes, wireframe, auto-rotate, model info, screenshot and fullscreen controls.
- Model information reports bounding dimensions, mesh count, vertex count and triangle count.
- Viewer remains owner-only and requires a short-lived server-signed ticket.

## New private modules
- FOG SCAN LAB: camera capture or image upload, percentage crop, grayscale/document/black-white filters, optional Italian OCR via Tesseract.js, PNG/PDF export and optional OCR text save to Fog Knowledge.
- FOG QR LAB: QR scan from camera or image; barcode formats when the browser has BarcodeDetector; jsQR fallback for QR; links are never opened automatically.
- FOG IMAGE LAB: resize, rotate, mirror and export PNG/JPEG/WebP.
- FOG PDF LAB: merge selected PDFs and extract specified page ranges using pdf-lib.
- FOG CONVERTER: local conversion for length, mass, volume, speed, digital storage, area, pressure, power and temperature.

## Voice access
Every new module has a visible button in PRIME and open commands through the existing voice command router. Scanner and QR camera start commands attempt to request browser permission and report when a manual permission action is needed.

## Dependencies / limits
- The scanner, OCR, PDF and QR functions run in the browser. Tesseract.js, pdf-lib and jsQR are loaded only when the corresponding action needs them. Internet access is required for these optional libraries.
- The browser must support camera access and the site must use HTTPS.
- QR scanning fallback decodes QR only; linear barcodes require native BarcodeDetector support.
- Automatic four-corner perspective correction, handwriting OCR, full PDF editing/signing, and photogrammetric 3D reconstruction are not included.
- OCR results should be reviewed before saving or sharing.
- New modules do not add D1 schema requirements. Saving extracted OCR text uses the existing `knowledge` workspace and requires the `AETHER_DB` binding.

## Verification
- Automated tests: 230 Python unit tests + 8 Node tests passed.
- `npm run check:js`: passed, including inline scripts and the 3D ES module.
- `npm run check:python`: passed.
- `npm run check:pages`: passed; root/public assets are synchronized and the required Pages Functions are present.
- Live browser, real camera permissions, WebGL rendering, CDN availability and production D1 were not exercised in this build environment.

## Deployment
- Replace repository files; keep `functions/` at the repository root and use `public/` as Pages output directory.
- No new Secrets or D1 migrations are required. Keep the existing `AETHER_DB` binding if cloud workspace storage is used.
- Use HTTPS for camera capture. First use of OCR/PDF/QR libraries may require internet because optional libraries are loaded from their CDN only when needed.
