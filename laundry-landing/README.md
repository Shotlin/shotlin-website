# Shotlin Laundry POS landing page (source for shotlin.in/laundry)

Next.js project exported as static files. Everything under `web/public/laundry/` is generated from here; edit the source here and rebuild.

```bash
npm ci
npm run dev        # preview at http://localhost:3000 (assets load from /laundry/...)
npm run build      # next build, then copies the export into ../web/public/laundry
```

- Brand, contact and URLs: `lib/data/site.ts`.
- Copy, FAQs and price (₹499/month): `app/Software.tsx`.
- The site (`web/`) is deployed as before; the page is served at `https://shotlin.in/laundry`.
