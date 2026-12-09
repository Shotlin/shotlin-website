# Leads → WhatsApp, Google Sheet (Excel) and Google Analytics

When a visitor sends the project brief form:

1. **WhatsApp (or Gmail) opens** with their message already written — to the company number `+91 70745 02635`. This always works; it needs nothing below.
2. **A row is added to a Google Sheet** — name, project type, stage, budget, timeline, idea, contact, how they sent it, page, where they came from. Download it as Excel any time (File → Download → .xlsx).
3. **Google Analytics 4 records a `generate_lead` event**, and a `contact_click` event for every tap on a WhatsApp, Gmail or phone button.

2 and 3 stay switched off until you paste two values into `web/site.config.json`:

```json
"analytics": { "ga4": "G-XXXXXXXXXX", "leadsEndpoint": "https://script.google.com/macros/s/…/exec" }
```

## A. Google Sheet (about 3 minutes, signed in as the Google account that should own the leads)

1. Create a new Google Sheet, name it "Shotlin leads".
2. **Extensions → Apps Script.** Delete the sample code and paste all of `web/scripts/leads-apps-script.gs`. Save.
3. **Deploy → New deployment → ⚙ → Web app.** Execute as: **Me**. Who has access: **Anyone**. Deploy, then approve the permission prompt (it only needs your own Sheet).
4. Copy the **Web app URL** (ends in `/exec`) → paste it as `leadsEndpoint` above.
5. Test: open the URL in a browser; it should show `{"ok":true,"service":"shotlin-leads"}`.

Notes
- "Anyone" is needed so website visitors' browsers can post to it. The URL is not shown to people, but it is in the site's JavaScript; the script ignores anything without a name, caps field length and defuses spreadsheet formulas, but a determined spammer could still add junk rows — delete them or redeploy the script to get a new URL.
- If you edit the script later: Deploy → Manage deployments → ✏ → New version.

## B. Google Analytics 4

1. analytics.google.com → Admin → Create → Property ("Shotlin") → Web data stream for `https://shotlin.in`.
2. Copy the **Measurement ID** (`G-…`) → paste it as `ga4` above.
3. In GA4 → Admin → Events, mark `generate_lead` as a **key event** (it then appears in Reports as a conversion).
4. A small cookie notice appears for visitors; Analytics counts them fully only if they press Accept (Consent Mode v2). Until then it receives only cookie-less pings.

## C. Publish

```
cd web
python scripts/site.py && python scripts/build_home.py   # regenerate pages (privacy text etc.)
npm run build                                            # check it builds
git add -A && git commit -m "Enable analytics and lead sheet" && git push
```

Vercel redeploys automatically. Then send a test brief from https://shotlin.in and check: the Sheet gets a row, GA4 → Reports → Realtime shows the event.

## What is stored, and privacy

Leads contain personal data (name, phone/email the visitor types). Keep the Sheet private (share only with the founders), delete rows you no longer need, and keep the Privacy page wording that says the form saves a copy.
