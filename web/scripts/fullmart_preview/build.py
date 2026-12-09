"""Build the supplied Flutter demo plus its Shotlin browser adapter."""
import argparse
import json
import re
import shutil
import subprocess
import tempfile
import zipfile
from pathlib import Path


def replace(path, old, new):
    source = path.read_text()
    if source.count(old) != 1:
        raise ValueError(f"{path.name}: expected one match for {old!r}")
    path.write_text(source.replace(old, new))


def adapt(project):
    lib = project / "lib/fullmart"
    partial = Path(__file__).resolve().parent
    for name in ("preview.dart", "preview_settings.dart", "preview_branding.dart"):
        shutil.copyfile(partial / name, lib / name)
    site = json.loads((partial.parents[1] / "site.config.json").read_text())
    (lib / "preview_contact.dart").write_text(
        f"const shotlinWhatsApp = {json.dumps('https://wa.me/' + site['wa'])};\n"
        f"const shotlinPhone = {json.dumps(site['waDisplay'])};\n"
    )
    shutil.copytree(partial / "branding", project / "assets/fullmart/branding")

    # Only the local FullMart palette derivation is used, so omit the app's
    # unrelated dashboard-theme model and its dependencies from this build.
    palette = project / "lib/core/theme/store_tab_palette.dart"
    content = palette.read_text().replace("import 'package:dealker_app/core/theme/remote_theme_model.dart';\n", "")
    start = content.index("  /// Palette for the tab at")
    end = content.index("  static StoreTabPalette derive", start)
    palette.write_text(content[:start] + content[end:])

    header = lib / "core/fm_header.dart"
    replace(header, "import 'fm_icons.dart';", "import 'fm_icons.dart';\nimport '../preview_settings.dart';")
    replace(header, "    switch (key) {", """    final tone = PreviewSettings.palette['action'];
    if (tone != null) {
      return StoreTabPalette.derive(
        background: Color.lerp(Colors.white, tone, .16)!,
        tabFill: Color.lerp(Colors.white, tone, .07)!,
        tabEdge: tone,
        text: Color.lerp(tone, Colors.black, .55)!,
      );
    }
    switch (key) {""")
    replace(header, "          FmOrderRideSwitch(shell: shell, palette: p),\n          const SizedBox(width: 8),",
        "          if (shell.enabledModules.contains('rides')) ...[\n            FmOrderRideSwitch(shell: shell, palette: p),\n            const SizedBox(width: 8),\n          ],")
    replace(header, "    final idx = stores.indexWhere",
        "    final showStoreTabs = stores.length > 1;\n    final idx = stores.indexWhere")
    replace(header,
        "        FmStoreTabBar(stores: stores, selectedIndex: idx < 0 ? 0 : idx, palette: p, onSelect: (s) { HapticFeedback.selectionClick(); if (s.key != moduleKey) shell.switchModule(s.key); }),",
        """        if (showStoreTabs)
          FmStoreTabBar(
            stores: stores,
            selectedIndex: idx < 0 ? 0 : idx,
            palette: p,
            onSelect: (store) {
              HapticFeedback.selectionClick();
              if (store.key != moduleKey) shell.switchModule(store.key);
            },
          ),""")
    replace(header, "decoration: BoxDecoration(color: p.tabFill, borderRadius:",
        "decoration: BoxDecoration(color: showStoreTabs ? p.tabFill : p.background, borderRadius:")
    theme = lib / "core/fm_theme.dart"
    replace(theme, "import 'package:flutter/material.dart';", "import 'package:flutter/material.dart';\nimport '../preview_settings.dart';")
    replace(theme, """  final dark = b.key == 'rides';""", """  final dark = b.key == 'rides';
  final accent = PreviewSettings.tone(dark ? 'highlight' : 'action', b.accent);
  final surface = dark ? b.canvas : PreviewSettings.tone('surface', b.canvas);
  final divider = PreviewSettings.tone('line', b.line);""")
    replace(theme, "scaffoldBackgroundColor: b.canvas,", "scaffoldBackgroundColor: surface,")
    replace(theme, "seedColor: b.accent, brightness: dark ? Brightness.dark : Brightness.light, primary: b.accent, surface: b.canvas",
        "seedColor: accent, brightness: dark ? Brightness.dark : Brightness.light, primary: accent, surface: surface")
    replace(theme, "dividerColor: b.line,", "dividerColor: divider,")

    grocery = lib / "modules/grocery/screens/home_screen.dart"
    replace(grocery, "import '../../../core/fm_header.dart';", "import '../../../core/fm_header.dart';\nimport '../../../preview_settings.dart';")
    replace(grocery, "  final _scroll = ScrollController();", """  final _scroll = ScrollController();
  final _founderCard = GlobalKey();
  int _tourScrollRevision = 0;
  bool _tourScrolling = false;

  Future<void> _tourScroll(String action) async {
    final revision = ++_tourScrollRevision;
    if (action == 'interrupt') {
      if (_tourScrolling && _scroll.hasClients) _scroll.jumpTo(_scroll.offset);
      _tourScrolling = false;
      return;
    }
    if (action == 'founders' && _loading) {
      await Future<void>.delayed(const Duration(milliseconds: 520));
    }
    if (!mounted || revision != _tourScrollRevision || !_scroll.hasClients) return;
    _tourScrolling = true;
    try {
      if (action == 'swipe') {
        await _scroll.animateTo(280.0.clamp(0.0, _scroll.position.maxScrollExtent).toDouble(),
          duration: const Duration(milliseconds: 650), curve: Curves.easeInOut);
        return;
      }
      for (var attempt = 0; attempt < 4; attempt++) {
        if (!mounted || revision != _tourScrollRevision || !_scroll.hasClients) return;
        final card = _founderCard.currentContext;
        if (card != null) {
          await Scrollable.ensureVisible(card, alignment: .54,
            duration: const Duration(milliseconds: 420), curve: Curves.easeOutCubic);
          return;
        }
        await _scroll.animateTo(_scroll.position.maxScrollExtent,
          duration: Duration(milliseconds: attempt == 0 ? 670 : 230), curve: Curves.easeOutCubic);
        await WidgetsBinding.instance.endOfFrame;
      }
    } finally {
      if (revision == _tourScrollRevision) _tourScrolling = false;
    }
  }""")
    replace(grocery, "    _scroll.addListener(() {", "    PreviewSettings.groceryTourScroll = _tourScroll;\n    _scroll.addListener(() {")
    replace(grocery, "    _scroll.dispose();", """    if (PreviewSettings.groceryTourScroll == _tourScroll) PreviewSettings.groceryTourScroll = null;
    _scroll.dispose();""")
    replace(grocery, "                    _gap(const HeroCarousel(), bottom: 10),",
        """                    if (PreviewSettings.shopFirst && PreviewSettings.shows('shops'))
                      _gap(ShopsNearby(onSeeAll: () => widget.onTab(2))),
                    if (PreviewSettings.shows('banners')) _gap(const HeroCarousel(), bottom: 10),""")
    replace(grocery, "                    _gap(const BuyAgain()),", "                    if (PreviewSettings.shows('reorder')) _gap(const BuyAgain()),")
    replace(grocery, "                    _gap(const StealDeals()),\n                    _gap(PromoBanner(kWideSlots[1])),",
        "                    if (PreviewSettings.shows('deals')) ...[_gap(const StealDeals()), _gap(PromoBanner(kWideSlots[1]))],")
    replace(grocery, "\n                    _gap(ShopsNearby(onSeeAll: () => widget.onTab(2))),",
        "\n                    if (!PreviewSettings.shopFirst && PreviewSettings.shows('shops'))\n                      _gap(ShopsNearby(onSeeAll: () => widget.onTab(2))),")
    replace(grocery, """                    _gap(ThemedSection(
                      art: 'sec2.webp',""", """                    if (PreviewSettings.shows('seasonal')) _gap(ThemedSection(
                      art: 'sec2.webp',""")

    # The bundled demo data is already loaded. Remove mock first-visit delays
    # from the adapter copy so taps reveal the destination in the next frame.
    for home in (
        grocery, lib / "modules/restaurant/screens/food_home.dart",
        lib / "modules/pharmacy/screens/home_screen.dart",
    ):
        content = home.read_text()
        content, replaced = re.subn(r"    (?:Future.delayed|Timer)\(const Duration\(milliseconds: (?:350|450|700)\), [^\n]+",
                                    "    _loading = false;", content, count=1)
        if replaced != 1:
            raise ValueError(f"{home}: expected one demo loading delay")
        home.write_text(content)

    cart = lib / "modules/grocery/widgets/cart_bar.dart"
    replace(cart, "import '../grocery_tokens.dart';", "import '../grocery_tokens.dart';\nimport '../../../preview_settings.dart';")
    replace(cart, "gradient: const LinearGradient(begin: Alignment.topLeft, end: Alignment.bottomRight, colors: [Color(0xFF36AE5C), Color(0xFF239349)]),",
        """gradient: LinearGradient(begin: Alignment.topLeft, end: Alignment.bottomRight,
              colors: [PreviewSettings.tone('action', const Color(0xFF36AE5C)),
                PreviewSettings.tone('dark', const Color(0xFF239349))]),""")

    service = lib / "modules/services/screens/home_screen.dart"
    replace(service, "import '../../../core/fm_header.dart';", "import '../../../core/fm_header.dart';\nimport '../../../preview_settings.dart';")
    replace(service, "              const _Instant(), const SizedBox(height: 20),",
        "              if (PreviewSettings.services.isEmpty) ...[const _Instant(), const SizedBox(height: 20)],")
    replace(service, """              const _Banner(), const SizedBox(height: 20),
              const _MostBooked(), const SizedBox(height: 20),
              const _Plans(), const SizedBox(height: 20),
              const _BigJobs(), const SizedBox(height: 20),""",
        """              if (PreviewSettings.services.isEmpty) ...[
                const _Banner(), const SizedBox(height: 20),
                const _MostBooked(), const SizedBox(height: 20),
                const _Plans(), const SizedBox(height: 20),
                const _BigJobs(), const SizedBox(height: 20),
              ],""")
    replace(service, "    final st = ServicesStore.i;\n    return ListenableBuilder(",
        """    final st = ServicesStore.i;
    final visibleCats = _cats.where((cat) => cat.label == 'All' ||
      kHomeCats.any((item) => item.name.startsWith(cat.label) && PreviewSettings.offers(item.name))).toList();
    return ListenableBuilder(""")
    replace(service, "        categories: _cats,\n        onCategory: (i) { if (i > 0) { final c = kHomeCats.firstWhere((k) => k.name.startsWith(_cats[i].label));",
        "        categories: visibleCats,\n        onCategory: (i) { if (i > 0) { final c = kHomeCats.firstWhere((k) => k.name.startsWith(visibleCats[i].label));")
    replace(service, "            for (final k in kHomeCats)", "            for (final k in kHomeCats.where((item) => PreviewSettings.offers(item.name)))")
    replace(service, "          Text('40+ in your town',", "          Text(PreviewSettings.services.isEmpty ? '40+ in your town' : '\u0024{PreviewSettings.services.length} selected',")
    search = lib / "modules/services/screens/search_screen.dart"
    replace(search, "import '../data/services_data.dart';", "import '../data/services_data.dart';\nimport '../../../preview_settings.dart';")
    replace(search, "kServices.values.where((s) => s.name", "kServices.values.where((s) => PreviewSettings.offers(s.category)).where((s) => s.name")
    replace(search, "kHomeCats.where((c) => c.name", "kHomeCats.where((c) => PreviewSettings.offers(c.name)).where((c) => c.name")

    data = lib / "modules/services/data/services_data.dart"
    service_data = data.read_text().splitlines(keepends=True)
    separate = ("wm_service", "wm_repair", "fridge_check", "geyser_service")
    for i, line in enumerate(service_data):
        if any(f"  '{key}':" in line for key in separate):
            service_data[i] = line.replace("category: 'AC & appliances'", "category: 'Appliance repair'")
        else:
            service_data[i] = line.replace("category: 'AC & appliances'", "category: 'AC service & repair'")
    data.write_text("".join(service_data))
    replace(data, "  SvcCategory('AC & appliances', SvcImg.ac, SvcRoute.category, 'ac'),",
        """  SvcCategory('AC service & repair', SvcImg.ac, SvcRoute.category, 'ac'),
  SvcCategory('Appliance repair', SvcImg.appliance, SvcRoute.category, 'appliances'),""")
    replace(data, "  SvcCategory('Tank cleaning', SvcImg.tank, SvcRoute.book, 'tank_clean'),",
        """  SvcCategory('Tank cleaning', SvcImg.tank, SvcRoute.book, 'tank_clean'),
  SvcCategory('Care plans', SvcImg.appliance, SvcRoute.plans),""")
    replace(data, "'ac': SvcCatPage('AC & appliances',", "'ac': SvcCatPage('AC service & repair',")
    replace(data, """    SvcSub('Washing machine', SvcImg.appliance, ['wm_service', 'wm_repair']),
    SvcSub('RO purifier', SvcImg.ro, ['ro_service', 'ro_filter', 'ro_install']),
    SvcSub('Fridge', SvcImg.appliance, ['fridge_check']),""", """  ]),
  'appliances': SvcCatPage('Appliance repair', 'Book a technician to diagnose or service your appliance',
    'Appliance care plans', 'Find support for the appliances you use every day', SvcImg.appliance, 'Washing machines', [
    SvcSub('Washing machine', SvcImg.appliance, ['wm_service', 'wm_repair']),
    SvcSub('Fridge', SvcImg.appliance, ['fridge_check']),""")

    banners = {
        'grocery': (grocery, "                    const _FootBrand(),",
            "                    _gap(ShotlinBanner('grocery', key: _founderCard).withPad()),"),
        'services': (service, "              const _Trust(),", "              const ShotlinBanner('services'),"),
        'restaurant': (lib / "modules/restaurant/screens/food_home.dart",
            "      ])),\n    ]);\n  }\n\n  // ---- header pieces", "        const ShotlinBanner('restaurant'),"),
        'ecommerce': (lib / "modules/ecommerce/screens/home_screen.dart",
            "          ])),\n        ])),\n      ]);\n    });\n  }\n}\n\nclass _SpeedSwitch",
            "            const ShotlinBanner('ecommerce'),"),
        'pharmacy': (lib / "modules/pharmacy/screens/home_screen.dart",
            "      ]),\n    );\n  }\n\n  Widget _tokenCard", "        const ShotlinBanner('pharmacy'),"),
        'rides': (lib / "modules/rides/screens/rides_home_screen.dart",
            "          ]),\n        ),\n      ),\n    );\n  }\n\n  Widget _chip", "            const ShotlinBanner('rides'),"),
    }
    for path, anchor, widget in banners.values():
        path.write_text("import '../../../preview_branding.dart';\n" + path.read_text())
        replace(path, anchor, f"{widget}\n{anchor}")

    # Apply defaults at render time while retaining the mockup's const constructors
    # and explicit colours used on artwork and dark sections.
    common = lib / "modules/grocery/widgets/home/home_common.dart"
    replace(common, "final Color color, subColor, linkColor;", "final Color color, subColor; final Color? linkColor;")
    replace(common, "this.linkColor = G.accent,", "this.linkColor,")
    replace(common, "color: linkColor,", "color: linkColor ?? G.accent,")
    replace(common, "final Color accent, idle, text;", "final Color idle, text; final Color? accent;")
    replace(common, "required this.onChanged, this.accent = G.accent,", "required this.onChanged, this.accent,")
    replace(common, "color: on ? accent : idle", "color: on ? (accent ?? G.accent) : idle")
    replace(common, "(selectedText ?? accent)", "(selectedText ?? accent ?? G.accent)")
    themed = lib / "modules/grocery/widgets/home/themed_section.dart"
    replace(themed, "this.accent = G.accent,", "this.accent,")
    themed.write_text(themed.read_text().replace(", accent,", ",").replace(
        "  final Color tagColor;", "  final Color? accent;\n  final Color tagColor;"))
    replace(themed, "selectedFill: w.dark ? w.accent : null", "selectedFill: w.dark ? (w.accent ?? G.accent) : null")

    ride_ui = lib / "modules/rides/widgets/rides_ui.dart"
    replace(ride_ui, "final Color bg, fg;", "final Color fg; final Color? bg;")
    replace(ride_ui, "this.bg = Rd.yellow,", "this.bg,")
    replace(ride_ui, "onTap == null ? Rd.line2 : bg,", "onTap == null ? Rd.line2 : (bg ?? Rd.yellow),")

    nav = lib / "modules/grocery/widgets/gwidgets.dart"
    nav.write_text("import '../../../preview_settings.dart';\n" + nav.read_text())
    replace(nav, "width: 22, height: 22, filterQuality: FilterQuality.medium),",
        """width: 22, height: 22, filterQuality: FilterQuality.medium,
                      color: index == i ? PreviewSettings.palette['action'] : null),""")

    def settings(path):
        if "preview_settings.dart" not in path.read_text():
            path.write_text("import '../../../preview_settings.dart';\n" + path.read_text())
        return path

    food = lib / "modules/restaurant/screens"
    checkout = settings(food / "cart_screen.dart")
    replace(checkout, "          const SizedBox(height: 12), _coupon(b),",
        "          if (PreviewSettings.hasFeature('food-coupons')) ...[const SizedBox(height: 12), _coupon(b)],")
    replace(checkout, "})), const SizedBox(width: 8),\n          Expanded(child: _whenTile(_s.schedule,",
        "})),\n          if (PreviewSettings.hasFeature('food-scheduling')) const SizedBox(width: 8),\n          if (PreviewSettings.hasFeature('food-scheduling')) Expanded(child: _whenTile(_s.schedule,")
    replace(checkout, "    Navigator.of(context).pushReplacement(MaterialPageRoute(builder: (_) => TrackingScreen(order: o, justPlaced: true)));",
        """    if (PreviewSettings.hasFeature('food-tracking')) {
      Navigator.of(context).pushReplacement(MaterialPageRoute(builder: (_) => TrackingScreen(order: o, justPlaced: true)));
    } else {
      final navigator = Navigator.of(context);
      await showDialog<void>(context: context, builder: (dialog) => AlertDialog(
        title: const Text('Demo order placed'),
        content: const Text('Your order is recorded in Orders.'),
        actions: [TextButton(onPressed: () => Navigator.pop(dialog), child: const Text('Done'))],
      ));
      if (mounted) navigator.pop();
    }""")
    restaurant = settings(food / "restaurant_screen.dart")
    source = restaurant.read_text()
    restaurant.write_text(source.replace("d.customisable", "(d.customisable && PreviewSettings.hasFeature('food-customisation'))")
        .replace("if (r.takesRequests)", "if (r.takesRequests && PreviewSettings.hasFeature('food-customisation'))")
        .replace("if (r.offer.isNotEmpty && r.open)", "if (r.offer.isNotEmpty && r.open && PreviewSettings.hasFeature('food-coupons'))"))

    shop = lib / "modules/ecommerce/screens"
    product = settings(shop / "product_screen.dart")
    replace(product, "          _card(Column(crossAxisAlignment: CrossAxisAlignment.start, children: [\n            Text('Offers',",
        "          if (PreviewSettings.hasFeature('shop-offers')) _card(Column(crossAxisAlignment: CrossAxisAlignment.start, children: [\n            Text('Offers',")
    shop_ui = settings(lib / "modules/ecommerce/widgets/sh_widgets.dart")
    replace(shop_ui, "for (var i = 0; i < 4; i++) Expanded(child: GestureDetector(onTap: () { HapticFeedback.selectionClick(); onTap(i); },",
        "for (var i = 0; i < 4; i++) if (i != 2 || PreviewSettings.hasFeature('shop-wishlist')) Expanded(child: GestureDetector(onTap: () { HapticFeedback.selectionClick(); onTap(i); },")
    shop_home = settings(shop / "home_screen.dart")
    replace(shop_home, "body: IndexedStack(index: i, children: [HomeTab",
        "body: IndexedStack(index: i == 2 && !PreviewSettings.hasFeature('shop-wishlist') ? 0 : i, children: [HomeTab")
    for path in (shop_ui, product):
        path.write_text(path.read_text().replace("child: Heart(p.id", "child: PreviewSettings.hasFeature('shop-wishlist') ? Heart(p.id")
            .replace("Heart(p.id)),", "Heart(p.id) : const SizedBox.shrink()),")
            .replace("Heart(p.id, size: 36)),", "Heart(p.id, size: 36) : const SizedBox.shrink()),"))
    shop_orders = settings(shop / "orders_screen.dart")
    for label, feature in (("Track", "shop-tracking"), ("Exchange size", "shop-returns"), ("Details", "shop-tracking")):
        shop_orders.write_text(shop_orders.read_text().replace(f"btn('{label}',",
            f"!PreviewSettings.hasFeature('{feature}') ? const Spacer() : btn('{label}',"))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", type=Path, help="Path to the supplied fullmart-app directory")
    parser.add_argument("--flutter", default="flutter", help="Flutter 3.50.1 executable")
    args = parser.parse_args()
    source = args.source.resolve()
    here = Path(__file__).resolve().parent
    output = here.parents[1] / "public/fullmart-preview"
    with tempfile.TemporaryDirectory(prefix="shotlin-fullmart-") as directory:
        project = Path(directory)
        shutil.copytree(source / "lib/fullmart", project / "lib/fullmart",
                        ignore=shutil.ignore_patterns("tool", "*.md", ".DS_Store"))
        palette = project / "lib/core/theme/store_tab_palette.dart"
        palette.parent.mkdir(parents=True)
        shutil.copyfile(source / "lib/core/theme/store_tab_palette.dart", palette)
        shutil.copytree(source / "assets/fullmart", project / "assets/fullmart",
                        ignore=shutil.ignore_patterns(".DS_Store"))
        fonts = project / "assets/fonts"
        fonts.mkdir()
        for family in ("DMSans", "PlusJakartaSans"):
            for font in (source / "assets/fonts").glob(f"{family}-*.ttf"):
                shutil.copyfile(font, fonts / font.name)
        (project / "web").mkdir()
        shutil.copyfile(here / "pubspec.yaml", project / "pubspec.yaml")
        for name in ("index.html", "flutter_bootstrap.js"):
            shutil.copyfile(here / name, project / "web" / name)
        shutil.copyfile(here / "theme_adapter.dart", project / "theme_adapter.dart")
        adapt(project)
        subprocess.run([args.flutter, "pub", "get", "--offline"], cwd=project, check=True)
        dart = Path(args.flutter).resolve().with_name("dart")
        subprocess.run([str(dart), "run", "theme_adapter.dart", str(project)], cwd=project, check=True)
        subprocess.run([args.flutter, "build", "web", "--no-pub", "--no-web-resources-cdn",
                        "--no-wasm-dry-run", "--base-href=/fullmart-preview/", "--target=lib/fullmart/preview.dart"],
                       cwd=project, check=True)
        built = project / "build/web"
        shutil.copytree(built, output, dirs_exist_ok=True,
                        ignore=shutil.ignore_patterns("webparagraph", "NOTICES", "skwasm*", "wimp*", "*.map", "*.symbols", "flutter.js", "flutter_service_worker.js",
                                                      "version.json", ".last_build_id"))
        private = here.parents[1] / "server/assets/fullmart-simulation-source.zip"
        private.parent.mkdir(parents=True, exist_ok=True)
        with zipfile.ZipFile(private, "w", zipfile.ZIP_DEFLATED) as source_bundle:
            for folder in ("lib", "web", "assets"):
                for path in sorted((project / folder).rglob("*")):
                    if path.is_file():
                        source_bundle.write(path, path.relative_to(project))
            for name in ("pubspec.yaml", "pubspec.lock"):
                source_bundle.write(project / name, name)
        print(f"FullMart preview published to {output}")


if __name__ == "__main__":
    main()
