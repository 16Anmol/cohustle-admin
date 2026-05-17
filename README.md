# CoHustle Admin Panel

Completely separate app from the main CoHustle frontend.
Runs on **port 6053**. Zero shared code with the main platform.

## Setup

```bash
cd cohustle-admin
cp .env.example .env        # add your VITE_API_URL
npm install
npm run dev                 # starts on http://localhost:6053
```

## Production build

```bash
npm run build               # outputs to dist/
npm run preview             # serves dist/ on port 6053
```

## Access

Open `http://localhost:6053` (or your deployed domain on port 6053).

Sign in with the Google account whose email is listed in your backend
`ADMIN_EMAILS` environment variable. Anyone else gets an "Access Denied" screen.

## Backend requirement

Your backend must have these env vars set:

```
ADMIN_EMAILS=you@example.com,other-admin@example.com
```

## Port

The dev server and preview both run strictly on **port 6053**.
If the port is taken the server will refuse to start (strictPort: true).

## Security

- No link to this panel exists anywhere in the main CoHustle platform
- The backend independently enforces `ADMIN_EMAILS` on every `/api/admin/*` route
- `robots.txt` equivalent: the HTML has `<meta name="robots" content="noindex, nofollow">`
- All auth is via the same JWT token as the main app — no separate credentials needed
