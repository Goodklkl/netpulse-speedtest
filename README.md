# NetPulse — Self-Hosted Speed Test Server

## Setup
1. Install Node.js (v18+ recommended).
2. Run `npm install` inside this folder.
3. Start the server: `npm start`
4. Open `http://localhost:3000` in your browser.

## Production VPS Notes
- Put Nginx or Caddy in front with HTTPS (Let's Encrypt).
- Disable `gzip` and `proxy_buffering` on `/api/download` and `/api/upload` so measurements stay accurate.
