# FullMart on Shotlin

## Proposal

Add `/fullmart/` to Shotlin and feature it under Launch Kits. FullMart is a hands-on app builder for business owners. Visitors choose what they want to sell or offer, try the customer experience, make it look like their business, and get an itemized software estimate. An owner should be able to get from “I run a laundry” to a working booking preview and a clear monthly cost without needing to know what a module is.

Keep Shotlin’s header and brand on the entry screen. Use the FullMart mockups for the app itself. The primary action is **Build my app**. **Try a sample** starts a ready-to-play demo such as **Local grocery**, **Laundry pickup**, or **Online shop**. Trying the demo and exploring prices require no sign-in or contact details.

The first page uses a white background, Shotlin’s Bricolage and Instrument Serif typography, and a pale blue grid behind the live device preview. The module picker uses FullMart’s original illustrated icons. On a phone, the headline, preview and module picker stack in that order.

## Shotlin website review

The published homepage explains Shotlin’s services and shows shipped work. Launch Kits presents individual products through screenshots, detail pages, and WhatsApp enquiries. FullMart fits as a featured launch kit with its own route and clearer next action. A short homepage link near the app work can point to the same page. The local site is a Vite multi-page build, so the configurator can use its own page and JavaScript entry. The existing brief opens WhatsApp or email, and the Google Sheets lead endpoint is blank in the checked-out configuration. The quote flow needs confirmed database persistence. [Shotlin homepage](https://shotlin.in/) · [Launch Kits](https://shotlin.in/launch-kits/) · [Lead integration notes](LEADS-SETUP.md)

## FullMart mockup and demo review

The supplied project contains 43 customer canvas screens across six modules, module design notes and assets, a Flutter demo, and an Android demo build. Grocery also has a vendor design canvas. Shop and Food have vendor specs, and Rides has rider-side material. The customer preview should come first. Show included business tools in the quote and preview vendor or rider views where the source designs are ready. The attached planning and agent files describe the FullMart project and its work history. This proposal takes the scope and order of work from the website request. [Customer designs](/Users/sayan/Documents/Fullmart/modules) · [Flutter demo contract](/Users/sayan/Documents/Fullmart/fullmart-app/FULLMART_DEMO.md)

| Customer label | First playable journey | Sample record found in both mockup and app code |
| --- | --- | --- |
| Grocery | Open a shop, choose a product, add it to the basket, place a demo order, and track it. | Ma Tara |
| Shop (e-commerce) | Choose a product size and colour, add to bag, pick a delivery option, and see the order. | Low-top canvas sneakers |
| Food | Browse a restaurant menu, choose add-ons, leave a kitchen note, and follow a demo order. | Nawab |
| Services | Set up a laundry pickup or cleaning slot. Also try a home-work quote or internet plan. | Foam-jet AC service |
| Medical (optional) | Try a sample doctor token or lab booking with fictitious patient details. | Sen Medical Hall |
| Rides (optional) | Choose a route and vehicle, then follow simulated pickup and drop-off. | Howrah Station |

I matched a source record per module. Saved browser captures also show the ride chooser with Bike at ₹62 and Toto at ₹55, matching the Dart fixtures. Both fresh local Flutter browser previews stayed on their loading screen during this review. Runtime parity across all screens is still to verify. [Saved ride chooser](/Users/sayan/Documents/Fullmart/.playwright-mcp/fullmart-vehicle-picker.png) · [Ride fixtures](/Users/sayan/Documents/Fullmart/fullmart-app/lib/fullmart/modules/rides/data/rides_data.dart)

For the website demo, copy the existing sample records and associated approved assets into a versioned catalogue with stable IDs. Preserve the original names, units, scenarios, and demo prices where the mockups and fixtures agree. Record discrepancies and fill missing data with fictional examples. Check all six modules against representative mockup screens and fixture counts. Use simulated orders, payments, addresses, booking results and maps. Medical starts unselected and its preview uses fictional records and preset demo actions. [FullMart module registry](/Users/sayan/Documents/Fullmart/fullmart-app/lib/fullmart/shell/module_registry.dart)

## Visitor experience

1. **Pick how to preview.** Offer **Mobile app** and **Desktop preview**. On a laptop, put the active preview beside the controls and keep the running estimate in view. On a phone, show one task at a time with **Try my app** and **View estimate** within thumb reach. The device switch preserves progress. Use the supplied mobile designs for the phone preview and a responsive customer layout for desktop. Treat a deployable customer website as an explicit option if Shotlin sells one.
2. **Choose what the business offers.** Show Grocery, Shop, Food, Services, Medical and Rides. Shop and e-commerce are one choice. Services opens a list of independently selectable categories. Include laundry, cleaning, AC and appliances, electrician, plumber, carpenter, painting, pest control, salon, internet and DTH, RO and water, construction, cooks and maids, movers, CCTV and tank cleaning. Select any combination, with a short explanation of what each adds. The customer app’s **Order | Ride** switch appears in the preview when Rides is selected alongside an ordering module. [Service categories](/Users/sayan/Documents/Fullmart/fullmart-app/lib/fullmart/modules/services/data/services_data.dart)
3. **Try a real task in the simulation.** Offer short prompts such as **Add groceries to your basket** or **Book a laundry pickup**. Show the actual interactive journey on the chosen device. Use progress cues and a brief completion state. Let visitors replay or reset the sample transaction while keeping their configuration. Footers, navigation and booking options update as modules and categories change.
4. **Make each selected module yours.** Step through the selected modules, starting with Grocery when selected. Give each its familiar default design and an alternate preset where a meaningful variant is available. Let visitors enter their brand name, pick accessible colours, and show or hide relevant sections such as **Offers**, **Shop by category**, **Nearby shops**, or **Book again**. Changes appear immediately. Visitors can keep defaults, skip ahead, or return from the estimate. Use preset IDs, colours, section order and enabled features to generate a versioned **design code** Shotlin can use to reopen or reconstruct the brief.
5. **Edit the build and price in one place.** Show each module, service category and paid add-on with its price and what it includes. Give every optional item a **Remove** action, show an immediate **Undo** after edits, and put **Quick add** at the bottom of the estimate. If a module is removed, hide its active sections and related fees immediately. Undo restores its previous design, sections and selected add-ons in one action. Keep a local draft so reloads keep progress. Store contact information only after form submission.
6. **Add your ideas.** Allow multiple predefined extras, such as scheduled delivery, multiple locations, a partner app, or a loyalty feature where applicable. **Add my idea** creates repeatable free-text entries. Visitors can edit or remove each idea from the estimate. Known extras show their approved price. Unpriced work appears as **Needs a quote** and stays with the brief.
7. **Choose how to pay and create the quote.** Compare **Managed monthly** and **One-time purchase** using the same configuration. A short form opens after either choice. Request name and WhatsApp number, with business name and city available as optional fields. After a successful save, show the quote number, name, creation time, amount, PDF download, and **Open WhatsApp**. On devices that support it, the WhatsApp handoff can open immediately after save. Keep the explicit button available if browser navigation is blocked.

## Pricing and quotation

| Option | How the estimate reads |
| --- | --- |
| Managed monthly | Shotlin brands, hosts, monitors and maintains the selected software on the client’s behalf. Show the base fee, monthly line items and total per month. Display any one-time onboarding separately. Describe what maintenance and support cover and any usage costs that will be billed separately. |
| One-time purchase | Show the one-time total for the selected scope and any separately priced hosting or support. Confirm what the purchase delivers and which ongoing costs the buyer owns before publishing the option. |

Use a Shotlin-approved INR rate card for each module, service category and paid extra, with included features clearly marked. Make the difference between software costs and sample basket totals, fares and service fees visible in the preview. Generate quotes from a shared catalogue and have the server confirm totals against the current rate-card version. If the price has changed since the visitor reviewed it, show the updated estimate before saving. Carry forward unpriced ideas as pending scope. Use draft amounts only in internal previews until sales pricing, billing inclusions and tax presentation are approved.

Save an immutable quote snapshot in a private database when the form is submitted. Include a unique quote ID, server-recorded submission time, visitor name and normalized phone number, business details if supplied, device and payment choices, modules and service components, design code and settings, added ideas, price lines and catalogue version. Keep submissions available to Shotlin in a private, filterable quote list with PDF retrieval. A retry after a double-click or interrupted connection should return the same quote. If saving fails, keep the draft available and let the visitor retry.

Generate the PDF and WhatsApp message from the same saved snapshot. The PDF starts with quote number, customer name, and submission date and time in IST, followed by the requirements, design choices, plans, prices and pending items. The WhatsApp message to Shotlin includes the quote number, name, selected plan and modules, total, design code and a limited-access PDF link. Click to chat opens a prefilled text message for the visitor to send. The PDF is available by link and through **Download PDF**. [WhatsApp click-to-chat documentation](https://faq.whatsapp.com/5913398998672934/)

## Prioritized build checklist

1. **P0 — Inventory the data and pricing.** Map the 43 customer screens to the existing Flutter flows, sample records, assets and component IDs. Mark gaps. Create the module and service catalogue and rate-card structure. Confirm which parts of Medical, Rides, vendor apps, rider apps and the admin dashboard are offered at launch.
2. **P0 — Build the first complete path.** Add the Shotlin route, Launch Kits entry, responsive device switcher and module checklist. Implement Grocery from shop to demo tracking. Add palette and section editing, local draft recovery, instant prices, remove, undo and quick add. Test the flow with someone who runs a business and has never used a software configurator.
3. **P0 — Make quotes work end to end.** Add both commercial options, the repeatable ideas editor, name and phone capture, server pricing, private database storage, quote ID and timestamp, private quote lookup, PDF and WhatsApp handoff. Test double submits, save failures, stale prices and alternate browser behavior with test data.
4. **P0 — Expand the preview before launch.** Add Shop, Services and Food, then the enabled Medical and Rides journeys. Implement each Services category as a selectable priced component. Reuse the fixed-price, visit-for-quote and recurring-plan demo paths where they fit. Check a representative journey in each enabled module against its mockup and sample records.
5. **P0 — Verify on phones and laptops.** Test 360–430 px mobile widths and a laptop layout, keyboard navigation and reduced motion. Check switching devices and modules midway, removing and restoring options, refresh during editing, and quote/PDF parity for both payment choices. Verify WhatsApp on mobile and desktop, and current catalogue pricing against the saved quote.
6. **P1 — Add useful shortcuts.** Add tested starter builds for grocery, fashion and laundry, and add selected vendor or rider previews as they become ready. Consider comparing two configurations side by side once the main flow is easy to finish.

## Decisions for launch

- Supply the approved monthly, one-time and setup prices and decide how support, hosting, usage costs, taxes and software ownership are described.
- Confirm whether Medical is shown at launch, whether Rides is a sellable option, and whether a desktop storefront is included in either plan.
- Confirm which vendor, rider and admin deliverables appear in the quote for each module, and which visual presets are ready for customer selection.
