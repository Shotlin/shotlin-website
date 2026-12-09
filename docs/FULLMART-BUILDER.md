# FullMart builder

The site route is `/fullmart/`. Run `npm run dev` from `web/` and choose **Get started**. Stores, Design, Estimate and Details use the same embedded customer app. On narrow screens, **Try the live app** switches between the current setup step and the phone.

## Customer preview

The embedded app is a Flutter web build of the supplied FullMart customer demo. It uses the original Flutter widgets, bundled assets, demo data and cart or booking state. The browser adapter sends the selected modules, add-ons, app name, logo, colour palette and Grocery layout to the app. The original five-store tab pattern remains in the app, and Rides uses the Order/Ride control. Nearby shops can move to the start of Grocery. A custom RGB or hex value produces a contrasting action colour, highlight, tints and borders across the six modules. Original promotional graphics, product photos and status colours retain their artwork.

The built preview lives in `web/public/fullmart-preview/` so it ships with the ordinary website build. To refresh it after changes to the supplied app, run the adapter build with Flutter 3.50.1 and the demo's cached dependencies.

The iPhone 18 Pro Max preview keeps a 440 × 956 logical display, with 62-point top and 34-point bottom safe areas. The body and screen scale together inside the builder. [Apple technical specifications](https://www.apple.com/iphone-18-pro/specs/) · [Measured iOS viewport](https://screens.guide/devices/iphone-18-pro-max)

The saved web demo uses the same iPhone frame on laptops and tablets, scaled to the available window height. On phone-sized screens it fills the browser viewport. Resizing switches layouts while keeping the same running store simulation and demo URL.

The homepage phone contains the live customer app. Its walkthrough scrolls Grocery, opens a screen in each of the six stores, and loops back to Grocery. The Grocery stretch visits the white founders card near the bottom. **Meet the founders** below the phone jumps directly to that card. Tapping, scrolling or typing takes control for 12 seconds after the last input. The tour waits while a text field is active, the builder is open, or the preview is offscreen. **Pause tour** keeps manual control until **Play tour** is selected. Reduced-motion visitors start with manual control.

```sh
python3 web/scripts/fullmart_preview/build.py /path/to/Fullmart/fullmart-app --flutter /path/to/flutter
```

The adapter stages a copy of the app and applies the preview changes there. It never reads the source project's production configuration or copies its credentials. It uses the offline map fallback. The widget source remains in the supplied FullMart project, and the web-specific adapter lives with this site.

## Prices and quote storage

`web/src/fullmart/catalog.json` drives the itemized estimate and the server calculations. The six main modules are each ₹5,000 monthly or ₹50,000 one time. Together they cost ₹30,000 monthly or ₹3,00,000 one time before add-ons.

| Add-on tier | Monthly | One time | Examples |
| --- | ---: | ---: | --- |
| Standard booking or feature | ₹1,000 | ₹10,000 | Electrician, plumber, scheduled food orders, wishlist |
| Multi-step workflow | ₹2,000 | ₹20,000 | Laundry, appliance repair, food delivery tracking, Shop returns |
| Recurring or complex scope | ₹2,500 | ₹25,000 | Care plans, construction, movers, partner app |

The tiers reflect the amount of configuration, booking steps and ongoing support each workflow needs. Indian software listings were used for context. Shopify India lists Starter and Basic commerce plans, DhobiDesk lists a ₹1,499 monthly laundry plan, and Zoho’s field service pricing adds capabilities such as multi-day appointments and maintenance plans at higher tiers. The FullMart prices cover the selected FullMart scope. [Shopify India pricing](https://www.shopify.com/in/pricing) · [DhobiDesk pricing](https://dhobidesk.in/) · [Zoho FSM pricing](https://www.zoho.com/fsm/pricing.html) · [Petpooja restaurant features and plans](https://www.petpooja.com/poss/pricing)

The local `dev` and `preview` commands use SQLite in `web/.fullmart-data/`. That directory holds customer details and is excluded from Git and deploy uploads. This store supports development only. The deployed `/api/fullmart/quotes` function uses PostgreSQL. Configure `DATABASE_URL` as a server-side environment variable and apply [the quote schema](../web/server/fullmart-quotes.sql) to that database before accepting submissions.

The server saves the name, normalized phone, configuration, both totals, quote number, submission timestamp, design code and custom ideas. Repeating the same submission returns the saved estimate. The estimate PDF uses an unguessable link, and both the PDF and web demo expire after 30 days. The demo API supplies only the simulated app configuration. The WhatsApp draft includes the estimate and demo links when the page is published. The local preview offers a PDF download to attach manually.

New web demos use `/fullmart/demo/<business-name>/`. Duplicate names get a date, timestamp in milliseconds, and a short random suffix. A unique database index reserves each URL. The receipt shows a generated password and can copy it with the link. Old demo links still work until their original expiration.

## CRM intake

Copy [the environment template](../web/.env.example) to `web/.env.local` for a local test, or set the same variables on the website host. `FULLMART_PUBLIC_ORIGIN` is the website’s deployed HTTPS address. `FULLMART_CRM_URL` is the CRM’s approved intake endpoint and `FULLMART_CRM_TOKEN` is its server-side bearer token. Set `FULLMART_CRM_PUBLIC_ORIGIN` when the CRM sign-in uses a different host from the intake API. Keep the token out of browser variables and Git.

The website sends the normalized WhatsApp number, business address, pricing plan, selected requirements and assets server-to-server. It expects the intake to respond with a `clientId`, which it uses to generate the CRM sign-in link in the WhatsApp draft. A failed sync leaves the quote saved and lets the visitor retry. The builder restores the receipt or the current form for up to ten minutes in the same tab.

This adapter targets the FullMart intake contract in the CRM source. The deployed CRM at `crm.shotlin.in` currently serves a session-authenticated CRM API and a Meta-signed webhook. Its FullMart intake route is unavailable. Use the endpoint and credentials supplied by the CRM owner once the matching API is available.

The Details form uses Vercel's IP country hint to default the WhatsApp selector. India and its land-border countries default to India and +91. Other detected countries use their own calling codes. Local previews default to India. The visitor chooses the number's country or pastes the complete international number. FullMart saves the normalized international number. If the server's rate card changes during setup, the builder returns to the itemized estimate with the current totals and keeps the details entered in the form.

## Android demo download

After a visitor saves an estimate, the same panel offers a signed APK for Android 7 and later. The APK bundles the customer simulation and uses the same app name, logo, palette and selected scope as the web demo. The Android launcher adds “· Shotlin” to the app name and uses the chosen logo. The APK and web demo contain sample data. The partner app and custom ideas are quoted requirements. The APK uses a private 30-day estimate token. All APK demos use one app ID, so installing another build from the same signer replaces the previous demo.

Rebuild the APK template after rebuilding the Flutter preview. The Android SDK needs platform `android-36` and build tools `36.0.0`. Use JDK 21 for the build.

```sh
python3 web/scripts/fullmart_android/build.py --sdk /path/to/android-sdk --java-home /path/to/jdk
```

Local development generates a dedicated demo signer with OpenSSL under the ignored `web/.fullmart-data/` directory when the first APK is downloaded. For Vercel, add a dedicated RSA private key and matching X.509 certificate as server-only PEM values in `FULLMART_APK_SIGNING_KEY` and `FULLMART_APK_SIGNING_CERT`. Keep the same signing identity across releases so successive demos from that environment can replace one another.

## Internal handoff

Open `/fullmart/team/` with the estimate number and Shotlin's team password. The AES-256 PDF uses the same password to open. It includes `requirements.json`, `design.json`, the logo when provided, and a reproducible Flutter simulation source bundle. The public estimate and demos each have their own endpoints.

Set a strong `FULLMART_HANDOFF_PASSWORD` on the server using 24 to 96 printable ASCII characters. Local development automatically creates a random password at `web/.fullmart-data/handoff-password.secret` with owner-only permissions when the team route is first requested. The Flutter build generates the private source zip at `web/server/assets/fullmart-simulation-source.zip`. Both files stay outside the public site and Git. For deployment, put that zip in private storage and set `FULLMART_HANDOFF_SOURCE_URL` to its HTTPS download endpoint and `FULLMART_HANDOFF_SOURCE_TOKEN` to its server-only bearer credential.

## Shotlin artwork

Each of the six store homes has a white Shotlin card below its regular shopping or booking content. The card features the official Shotlin logo and a photo of the two founders. It opens a contact panel with the official phone number and WhatsApp. A custom app name and logo appear with the lower card when selected. The original Shotlin symbol and portraits are in [the simulation artwork directory](../web/scripts/fullmart_preview/branding/).

Choose **View Shotlin banners** below the phone preview to review all six in the same layout used by the customer app.
