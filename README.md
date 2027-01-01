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

This checks the Felt tokens, rebuilds `dist/`, serves it, and fails if the build still points at Figma Make, the old Supabase host, or a smiles API.

Open `/preview.html` after `npm run dev` to see the token table and base components.
