# Felt

Standalone Vite + React app. Smile detection runs in the browser. Webcam frames and smile data stay on the device.

## Run

```
npm i
npm run dev
```

Camera access needs a secure context, so use localhost or HTTPS.

## Build

```
npm run build
```

`dist/` is a static site. Serve that folder from any static host.

## Check

```
npm run check
```

This rebuilds `dist/`, serves it, and fails if the build still points at Figma Make, the old Supabase host, or a smiles API.
