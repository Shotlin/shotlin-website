# FullMart link-preview image

`fullmart-og.html` is the template for `public/img/fullmart/og-fullmart-v2.jpg` (1200 × 630): pure white, the real FullMart app screens in phone frames, royal blue accent text.

To rebuild after the app UI or wording changes: open the HTML at 1200 × 630, screenshot it, then
`magick shot.png -quality 84 -sampling-factor 4:2:0 -strip public/img/fullmart/og-fullmart-v2.jpg`
(keep it under ~300 KB; WhatsApp ignores heavier thumbnails) and point the `og:image` / `twitter:image` tags in `fullmart/index.html` at the new file name. A new file name makes WhatsApp, Facebook and X fetch the fresh image instead of a cached one.
