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

`web/src/fullmart/catalog.json` drives the itemized estimate and the server calculations. The six main modules are each ₹5,000 monthly or ₹50,000 one time. Together they cost ₹30,000 monthly or ₹3,00,000 one time before add-ons. Those are the India prices, before 18% GST.

Outside India, `international` in the catalog applies: ₹8,000 monthly per module ($104), and one time ₹80,000 ($1,040, POS included) for the first module plus ₹40,000 ($520) for each extra one. Add-ons are the same everywhere. When prices change, deploy the website first and the CRM-side FullMart service right after it, because that service calculates the saved estimate. The other order can show a visitor a lower price than the one saved.

| Add-on tier | Monthly | One time | Examples |
| --- | ---: | ---: | --- |
| Standard booking or feature | ₹1,000 | ₹10,000 | Electrician, plumber, scheduled food orders, wishlist |
| Multi-step workflow | ₹2,000 | ₹20,000 | Laundry, appliance repair, food delivery tracking, Shop returns |
| Recurring or complex scope | ₹2,500 | ₹25,000 | Care plans, construction, movers, partner app |

The tiers reflect the amount of configuration, booking steps and ongoing support each workflow needs. Indian software listings were used for context. Shopify India lists Starter and Basic commerce plans, DhobiDesk lists a ₹1,499 monthly laundry plan, and Zoho’s field service pricing adds capabilities such as multi-day appointments and maintenance plans at higher tiers. The FullMart prices cover the selected FullMart scope. [Shopify India pricing](https://www.shopify.com/in/pricing) · [DhobiDesk pricing](https://dhobidesk.in/) · [Zoho FSM pricing](https://www.zoho.com/fsm/pricing.html) · [Petpooja restaurant features and plans](https://www.petpooja.com/poss/pricing)

The local `dev` and `preview` commands use SQLite in `web/.fullmart-data/`. For production, the website proxies `/api/fullmart/quotes` to the FullMart service on Shotlin’s CRM server. That service uses CRM-side PostgreSQL with [the quote schema](../web/server/fullmart-quotes.sql), creates PDFs and signs Android APKs. The website deployment needs only the API endpoint and its gateway token.

The server saves the name, normalized phone, configuration, both totals, quote number, submission timestamp, design code and custom ideas. Repeating the same submission returns the saved estimate. The estimate PDF uses an unguessable link, and both the PDF and web demo expire after 30 days. The demo API supplies only the simulated app configuration. The WhatsApp draft includes the estimate and demo links when the page is published. The local preview offers a PDF download to attach manually.

New web demos use `/fullmart/demo/<business-name>/`. Duplicate names get a date, timestamp in milliseconds, and a short random suffix. A unique database index reserves each URL. The receipt opens the 30-day demo directly. Old demo links still work until their original expiration.

## CRM intake

Use [the environment template](../web/.env.example) to set the website’s two server-side variables. `FULLMART_CRM_URL` is `https://crm-api.shotlin.in/api/fullmart/quotes`. `FULLMART_CRM_TOKEN` is the website gateway credential. The CRM server holds the website origin, PostgreSQL connection, separate intake credential and Android signing pair. Keep credentials out of browser variables and Git.

The FullMart service sends the normalized WhatsApp number, business address, pricing plan, selected requirements and assets to the internal CRM intake. It expects a `clientId` in return. The CRM reference and technical requirements stay on the server. Staff sign in at `https://crm.shotlin.in/login` and open the saved quote through the client’s Activity tab. A failed sync leaves the quote saved and lets the visitor retry. The builder restores the receipt or current form for up to ten minutes in the same tab.

The Details form uses Vercel's IP country hint to default the WhatsApp selector. India and its land-border countries default to India and +91. Other detected countries use their own calling codes. Local previews default to India. The visitor chooses the number's country or pastes the complete international number. FullMart saves the normalized international number. If the server's rate card changes during setup, the builder returns to the itemized estimate with the current totals and keeps the details entered in the form.

## Android demo download

After a visitor saves an estimate, the same panel offers a signed APK for Android 7 and later. The APK bundles the customer simulation and uses the same app name, logo, palette and selected scope as the web demo. The Android launcher adds “· Shotlin” to the app name and uses the chosen logo. The APK and web demo contain sample data. The partner app and custom ideas are quoted requirements. The APK uses a private 30-day estimate token. All APK demos use one app ID, so installing another build from the same signer replaces the previous demo.

Rebuild the APK template after rebuilding the Flutter preview. The Android SDK needs platform `android-36` and build tools `36.0.0`. Use JDK 21 for the build.

```sh
python3 web/scripts/fullmart_android/build.py --sdk /path/to/android-sdk --java-home /path/to/jdk
```

Local development generates a dedicated demo signer with OpenSSL under the ignored `web/.fullmart-data/` directory when the first APK is downloaded. On the CRM server, set a dedicated RSA private key and matching X.509 certificate in `FULLMART_APK_SIGNING_KEY` and `FULLMART_APK_SIGNING_CERT`. Keep the same signing identity across releases so successive demos from that environment can replace one another.

## Internal handoff

Sign in to Shotlin CRM and open the client’s FullMart estimate under **Clients → Activity**. The CRM stores the estimate reference, selected requirements, design configuration, and demo and APK links. The internal handoff archive is a CRM download and uses the CRM session. The website’s downloadable PDF contains the commercial estimate. The Flutter build generates the simulator source ZIP at `web/server/assets/fullmart-simulation-source.zip` for private CRM storage.

## Shotlin artwork

Each of the six store homes has a white Shotlin card below its regular shopping or booking content. The card features the official Shotlin logo and a photo of the two founders. It opens a contact panel with the official phone number and WhatsApp. A custom app name and logo appear with the lower card when selected. The original Shotlin symbol and portraits are in [the simulation artwork directory](../web/scripts/fullmart_preview/branding/).

Choose **View Shotlin banners** below the phone preview to review all six in the same layout used by the customer app.
