import 'dart:convert';
import 'dart:js_interop';
import 'dart:ui' show PointerDeviceKind;

import 'package:flutter/material.dart';
import 'package:web/web.dart' as web;

import 'preview_settings.dart';
import 'preview_branding.dart';
import 'core/fm_module.dart';
import 'core/fm_theme.dart';
import 'modules/ecommerce/data/ecommerce_data.dart' as shop;
import 'modules/ecommerce/screens/product_screen.dart' as shop;
import 'modules/grocery/screens/shop_screen.dart' as grocery;
import 'modules/pharmacy/screens/doctors_screen.dart' as medical;
import 'modules/restaurant/data/restaurant_data.dart' as food;
import 'modules/restaurant/screens/restaurant_screen.dart' as food;
import 'modules/rides/screens/parcel_screen.dart' as rides;
import 'modules/services/screens/service_book_screen.dart' as services;
import 'shell/module_registry.dart';

void main() {
  WidgetsFlutterBinding.ensureInitialized();
  // Semantics stay opt-in: Flutter exposes its accessibility switch for screen-reader users. Forcing the
  // semantics tree on made every frame and tap slower on low-end phones.
  final showBanners = Uri.base.queryParameters['view'] == 'shotlin-banners';
  runApp(showBanners
    ? MaterialApp(
        debugShowCheckedModeBanner: false,
        title: 'Shotlin banners · FullMart',
        theme: fmThemeFor(FmBrand.grocery),
        home: const ShotlinBannerGallery(),
      )
    : const PreviewApp());
}

void notifyParent(Map<String, Object?> message) {
  web.window.parent?.postMessage(jsonEncode(message).toJS, web.window.location.origin.toJS);
}

class PreviewApp extends StatefulWidget {
  const PreviewApp({super.key});

  @override
  State<PreviewApp> createState() => _PreviewState();
}

class _PreviewState extends State<PreviewApp> implements FmShellActions {
  final navigator = GlobalKey<NavigatorState>();
  late final JSFunction listener;
  var active = 'grocery';
  var modules = <String>['grocery'];
  var homeRevision = 0;
  var dataStandalone = false;
  final walkthrough = Uri.base.queryParameters['view'] == 'walkthrough';
  final compact = Uri.base.queryParameters['performance'] == 'mobile';
  var visible = true;
  var sliding = false;
  var tourRevision = 0;

  @override
  void initState() {
    super.initState();
    listener = ((web.MessageEvent event) {
      if (event.origin != web.window.location.origin ||
          event.source != web.window.parent || !event.data.isA<JSString>()) return;
      final Object? data;
      try { data = jsonDecode((event.data as JSString).toDart); } on FormatException { return; }
      if (data is! Map) return;
      if (data['type'] == 'fullmart:visibility') {
        final next = data['visible'] == true;
        if (visible != next) setState(() => visible = next);
        return;
      }
      if (walkthrough && data['type'] == 'fullmart:tour') {
        _tour(data['action'], data['module']);
        return;
      }
      if (data['type'] != 'fullmart:configure') return;
      final Map config = data;
      final keys = (data['modules'] as List).whereType<String>().toSet();
      final chosen = [for (final key in ['grocery', 'pharmacy', 'ecommerce', 'restaurant', 'services', 'rides'])
        if (keys.contains(key)) key];
      final target = data['focus'];
      final next = chosen.contains(target) ? target as String
          : chosen.contains(active) ? active
          : chosen.isEmpty ? '' : chosen.first;
      if ((target != null && target == next) || next != active) {
        navigator.currentState?.popUntil((route) => route.isFirst);
      }
      setState(() {
        dataStandalone = config['standalone'] == true;
        modules = chosen;
        active = next;
        if (config['resetHome'] == true) homeRevision++;
        final tone = config['accent'];
        final tones = config['palette'];
        PreviewSettings.palette = {
          if (tone is int) 'action': Color(tone),
          if (tones is Map) for (final entry in tones.entries)
            if (entry.key is String && entry.value is int) entry.key as String: Color(entry.value as int),
        };
        PreviewSettings.setLogo(config['logo']);
        final features = config['features'];
        PreviewSettings.features = features is List ? features.whereType<String>().toSet() : null;
        PreviewSettings.shopFirst = config['layout'] == 'shops';
        PreviewSettings.sections = (config['sections'] as List).whereType<String>().toSet();
        PreviewSettings.services = (config['services'] as List).whereType<String>().toSet();
        PreviewSettings.brand = (config['brand'] as String).trim();
      });
      notifyParent({'type': 'fullmart:active', 'module': active});
    }).toJS;
    web.window.addEventListener('message', listener);
    WidgetsBinding.instance.addPostFrameCallback((_) => notifyParent({'type': 'fullmart:ready'}));
  }

  void _tour(Object? action, Object? key) {
    final revision = ++tourRevision;
    if (action == 'interrupt') {
      PreviewSettings.groceryTourScroll?.call('interrupt');
      return;
    }
    if (key is! String || !modules.contains(key)) return;
    final nav = navigator.currentState;
    if (nav == null) return;
    if (action == 'home' || action == 'show-founders') {
      nav.popUntil((route) => route.isFirst);
      setState(() {
        sliding = key != active;
        active = key;
        homeRevision++;
      });
      if (action == 'show-founders') {
        WidgetsBinding.instance.addPostFrameCallback((_) {
          if (mounted && revision == tourRevision) PreviewSettings.groceryTourScroll?.call('founders');
        });
      }
    } else if (active == key) {
      if (action == 'swipe' || action == 'founders') PreviewSettings.groceryTourScroll?.call(action as String);
      if (action == 'back') nav.popUntil((route) => route.isFirst);
      if (action == 'detail' && !nav.canPop()) {
        nav.push(MaterialPageRoute(builder: (context) => switch (key) {
          'grocery' => const grocery.ShopScreen(),
          'restaurant' => food.RestaurantScreen(r: food.kRecommended.first),
          'ecommerce' => const shop.ProductScreen(shop.sneakers),
          'pharmacy' => medical.DoctorsScreen(onBack: () => Navigator.of(context).pop()),
          'services' => const services.ServiceBookScreen(serviceId: 'clean_home'),
          _ => const rides.ParcelScreen(),
        }));
      }
    }
  }

  @override
  void dispose() {
    web.window.removeEventListener('message', listener);
    super.dispose();
  }

  @override
  List<String> get enabledModules => modules;
  @override
  bool get rideMode => active == 'rides';
  @override
  void switchModule(String key) {
    if (!modules.contains(key) || key == active) return;
    setState(() {
      sliding = false;
      active = key;
    });
    notifyParent({'type': 'fullmart:active', 'module': active});
  }

  @override
  void setRideMode(bool ride) {
    if (ride) {
      switchModule('rides');
    } else if (rideMode) {
      switchModule(modules.firstWhere((key) => key != 'rides', orElse: () => 'rides'));
    }
  }

  @override
  Widget build(BuildContext context) {
    final choices = kFmModules.where((module) => module.key == active);
    final module = choices.firstOrNull;
    return MaterialApp(
      debugShowCheckedModeBanner: false,
      navigatorKey: navigator,
      theme: fmThemeFor(module?.brand ?? FmBrand.grocery),
      scrollBehavior: const MaterialScrollBehavior().copyWith(dragDevices: {
        PointerDeviceKind.touch, PointerDeviceKind.mouse, PointerDeviceKind.trackpad, PointerDeviceKind.stylus,
      }),
      builder: (context, child) {
        final media = MediaQuery.of(context);
        // The browser draws device chrome over this edge-to-edge Flutter view.
        const safeArea = EdgeInsets.only(top: 62, bottom: 34);
        final adjusted = web.window.parent == web.window || dataStandalone
            ? media : media.copyWith(
              viewPadding: safeArea,
              padding: media.viewInsets.bottom > 0 ? safeArea.copyWith(bottom: 0) : safeArea,
            );
        return MediaQuery(
          data: compact ? adjusted.copyWith(disableAnimations: true) : adjusted,
          child: TickerMode(enabled: visible, child: child!),
        );
      },
      home: AnimatedSwitcher(
        duration: Duration(milliseconds: compact ? 0 : 300),
        switchInCurve: Curves.easeOut,
        transitionBuilder: (child, animation) {
          final fade = FadeTransition(opacity: animation, child: child);
          return sliding
            ? SlideTransition(position: Tween(begin: const Offset(.13, 0), end: Offset.zero).animate(animation), child: fade)
            : fade;
        },
        child: module == null
          ? const Scaffold(key: ValueKey('empty'), body: Center(child: Text('Choose a store to preview your app.')))
          : KeyedSubtree(key: ValueKey((active, homeRevision)), child: Builder(builder: (context) => module.buildHome(context, this))),
      ),
    );
  }
}
