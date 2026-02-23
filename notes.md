# Notes

## CORS and Preflight Requests

### The Problem: Browsers Remember Who You Are

When you log into your bank at `bank.com`, the browser stores a cookie. Every request to `bank.com` automatically includes that cookie — you're authenticated.

If you visit `evil.com`, and there were no restrictions, JavaScript on `evil.com` could make a request to `bank.com/api/transfer?to=hacker&amount=10000`. The browser would attach your bank cookie, and the bank would think you made that request.

### The Solution: Same-Origin Policy (1995)

Netscape introduced this in 1995 with the first version of JavaScript. The rule: JavaScript on one origin (scheme + host + port) cannot read responses from a different origin. So `localhost:5173` cannot read responses from `localhost:8080` — different ports mean different origins.

This protects users by default. Old servers that existed before CORS was invented are automatically safe — browsers simply block cross-origin requests to them.

### The New Problem: Legitimate Cross-Origin Requests

Modern apps genuinely need cross-origin requests — like a React frontend on `:5173` talking to a Go backend on `:8080`. CORS (standardized as a W3C recommendation in 2014) was designed to selectively relax the same-origin policy.

### Why Preflight Exists

There are two categories of requests:

**"Simple" requests** (GET, simple POST with form data) — browsers send these directly because HTML forms could always do this even before JavaScript existed. The server's response headers tell the browser whether to let JavaScript read the response.

**"Dangerous" requests** (POST with JSON, DELETE, PUT, custom headers) — these could cause side effects on the server (delete data, transfer money). The browser sends an `OPTIONS` preflight first to ask: "Hey server, will you accept a DELETE from `localhost:5173`?"

- If server says yes (returns CORS headers) → browser sends the real DELETE
- If server says no (no CORS headers) → browser blocks it, the DELETE never happens

### Why Not Just Send It and Block the Response?

For a `DELETE /api/images/5`, the damage is already done once the server processes it — the image is deleted. Blocking the response doesn't undo the deletion. The preflight prevents the dangerous request from ever reaching the server in the first place.

This design protects old servers that don't know about CORS. They won't respond to the OPTIONS check with CORS headers, so the browser blocks the request. They're safe without changing any code.

### References

- [CORS - MDN](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CORS)
- [Preflight request - MDN](https://developer.mozilla.org/en-US/docs/Glossary/Preflight_request)
- [Same-origin policy - MDN](https://developer.mozilla.org/en-US/docs/Web/Security/Same-origin_policy)
- [Why Does CORS Exist? A Brief History](https://furkanbaytekin.dev/blogs/why-does-cors-exist-a-brief-history-of-cross-origin-policies)
- [CORS and Preflight Requests - Baeldung](https://www.baeldung.com/cs/cors-preflight-requests)

## Tailwind CSS and ShadCN UI Setup

### Tailwind CSS v4 with Vite

Tailwind v4 uses a Vite plugin instead of the old PostCSS config approach. Setup requires:
- `npm install tailwindcss @tailwindcss/vite`
- Add `tailwindcss()` to the Vite plugins array
- Replace all default CSS with `@import "tailwindcss"` in `index.css`

### ShadCN UI — Not a Traditional Library

ShadCN is not an npm package you install. It's a collection of copy-paste components that live in your project's source code. This gives you full control to customize them. The `shadcn` CLI copies components into your project, but they can also be set up manually.

### ShadCN Dependencies

Four libraries that ShadCN components rely on:
- **class-variance-authority (cva)** — defines component variants (e.g. button can be "default", "destructive", "outline"). You declare variant options and it generates the right class strings
- **clsx** — conditionally joins class names together (e.g. `clsx("p-4", isActive && "bg-blue")`)
- **tailwind-merge** — intelligently merges Tailwind classes so later classes win (e.g. `p-4` + `p-2` = `p-2`, not both applied)
- **lucide-react** — icon library used by ShadCN components

### The `cn()` Utility

Every ShadCN component uses `cn()` from `src/lib/utils.ts`. It combines `clsx` + `tailwind-merge` so you can pass conditional classes and override defaults cleanly:
```ts
import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
```

### CSS Theme Variables

ShadCN uses CSS custom properties (`--color-primary`, `--color-destructive`, etc.) wrapped in `@theme inline` so Tailwind recognizes them as valid color values. Components reference these variables instead of hardcoded colors, making it easy to change the entire theme by updating a few CSS variables.

### Path Alias `@/`

Both TypeScript and Vite need to be configured separately for the `@/` import alias:
- **tsconfig.app.json** — `baseUrl` + `paths` so TypeScript/IDE understands `@/` imports
- **vite.config.ts** — `resolve.alias` so the bundler resolves `@/` to `./src/` at build time

Without both configurations, either the editor would show errors or the build would fail.

## Image Upload and Gallery Components

### Upload Component — FormData and Multipart Uploads

The browser automatically sets the `Content-Type` header to `multipart/form-data` with the correct boundary when you pass a `FormData` object to `fetch`. You should NOT set the Content-Type header manually — the browser needs to generate the boundary string that separates the parts.

The file is appended under the key `"image"` in FormData, which matches what the Go handler expects (`r.FormFile("image")`).

### Gallery Component — Serving Images from the API

Each `<img>` tag has `src={API_URL}/api/images/${img.id}`. The browser makes a GET request to our Go endpoint, which responds with raw image bytes and the correct Content-Type header. The browser renders the image natively — no Base64 encoding or Blob URLs needed.

### Refresh Pattern — Counter as useEffect Dependency

The problem: after uploading, the gallery needs to re-fetch the image list.

The solution: a simple counter pattern:
- `refreshKey` state in App starts at `0`
- `onUploadSuccess` increments it: `setRefreshKey((k) => k + 1)`
- `ImageGallery` has `refreshKey` in its `useEffect` dependency array — when the value changes, the effect re-runs and fetches fresh data

This avoids lifting the images state up to the parent or using a shared state library. The gallery owns its own data fetching, and the parent just signals "something changed, refresh."

### Responsive Grid with Tailwind

`grid-cols-2 md:grid-cols-3 lg:grid-cols-4` — Tailwind's responsive prefixes (`md:`, `lg:`) apply styles at different breakpoints. This gives 2 columns on mobile, 3 on medium screens, 4 on large screens — all in a single class string.

### CSS Utilities for Images

- `object-cover` — crops the image to fill its container without distortion (maintains aspect ratio, clips overflow)
- `truncate` — adds `text-overflow: ellipsis` with `overflow: hidden` and `white-space: nowrap` to cut long filenames with `...`

## Delete with Confirmation Dialog

### Building a Modal Without Radix UI

ShadCN normally uses Radix UI primitives for dialogs, but a simple modal can be built with plain React:
- Conditionally render based on an `open` boolean — when false, return `null`
- Backdrop: `fixed inset-0 bg-black/80` covers the screen, clicking it closes the dialog
- Dialog box: centered with `left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2` — move to 50% from top-left of the viewport, then shift back by half its own width/height
- `z-50` ensures the dialog renders above all other content

### State as Both Data and UI Control

`deleteTarget` stores the full `Image` object or `null`. This serves double duty:
- **UI control**: `deleteTarget !== null` determines if the dialog is open
- **Data**: provides the image name (for the confirmation message) and id (for the DELETE request)

This is a common React pattern — using a single piece of state to control both what to show and what data to act on, instead of having separate `isOpen` and `selectedImage` states.

### Reusing Fetch Logic

`fetchImages` was extracted from inside `useEffect` into a standalone function so both the initial load/refresh effect and `handleDelete` can call it. Functions defined inside `useEffect` are scoped to that effect and can't be called from event handlers.
