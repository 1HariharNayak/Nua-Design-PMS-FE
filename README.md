# NUA-PM Frontend

React and Vite client for the NUA Design Project Management System.

## Development

Use Node.js 20 or newer. Install dependencies with `npm ci`, then run `npm run dev`. Vite serves the client on its configured development port.

Copy `.env.development.example` to `.env.development` and set the public `VITE_API_BASE_URL` for the backend API. Vite variables are embedded in client assets; never place backend credentials or secrets in a `VITE_` variable.

## Production build

Set `VITE_API_BASE_URL` to the confirmed HTTPS backend API URL in the build environment, then run `npm run build`. The value is public and fixed into the generated bundle at build time. Preview with `npm run preview`.

The tracked `.env.example`, `.env.development.example`, and `.env.production.example` files contain public configuration templates only. Keep populated local `.env` files out of Git.
