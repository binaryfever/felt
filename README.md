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

The Cloudflare Vite plugin writes the static site to `.cloudflare/output/v1/workers/default/assets`. Workers Builds runs `npx cf build`.

A small Worker in `worker/` answers byte-range requests for `/demo.mp4` with `206 Partial Content`, which seeking and Safari playback need. Every other path is served straight from static assets. Run `npx vite preview` to try it locally.

## Check

```
npm run check
```

This checks the Felt tokens, rebuilds the static assets, serves them, and fails if the build still points at Figma Make, the old Supabase host, or a smiles API.

Open `/preview.html` after `npm run dev` to see the token table and base components.
