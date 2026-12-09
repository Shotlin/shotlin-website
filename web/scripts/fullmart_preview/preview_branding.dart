import 'package:flutter/material.dart';
import 'package:web/web.dart' as web;

import 'preview_contact.dart';
import 'preview_settings.dart';

const _brandInk = Color(0xff151925);
const _art = 'assets/fullmart/branding';
const _link = Color(0xff234687);

void _openWhatsApp() {
  if (web.window.location.hostname == 'appassets.androidplatform.net') {
    web.window.location.assign(shotlinWhatsApp);
  } else {
    web.window.open(shotlinWhatsApp, '_blank', 'noopener,noreferrer');
  }
}

void showShotlinContact(BuildContext context) {
  showModalBottomSheet<void>(
    context: context,
    useSafeArea: true,
    showDragHandle: true,
    backgroundColor: Colors.white,
    builder: (context) => SafeArea(
      top: false,
      child: SingleChildScrollView(
        padding: const EdgeInsets.fromLTRB(22, 0, 22, 22),
        child: Column(mainAxisSize: MainAxisSize.min, crossAxisAlignment: CrossAxisAlignment.start, children: [
          Container(
            width: double.infinity, height: 146,
            decoration: BoxDecoration(color: const Color(0xffe9efff), borderRadius: BorderRadius.circular(16)),
            child: Image.asset('$_art/founders.webp', alignment: Alignment.bottomCenter, fit: BoxFit.contain),
          ),
          const SizedBox(height: 16),
          const Text('Built by Shotlin', style: TextStyle(color: _brandInk, fontSize: 25, fontWeight: FontWeight.w800)),
          const SizedBox(height: 6),
          const Text('This FullMart preview uses sample data. Contact Shotlin to discuss building this app for your business.',
              style: TextStyle(color: _brandInk, fontSize: 14)),
          const SizedBox(height: 12),
          FilledButton.icon(
            onPressed: _openWhatsApp,
            icon: const Icon(Icons.chat_outlined, size: 18),
            label: const Text('WhatsApp Shotlin'),
            style: FilledButton.styleFrom(backgroundColor: const Color(0xffe9f1ff), foregroundColor: _link),
          ),
          const SizedBox(height: 5),
          const SelectableText(shotlinPhone, style: TextStyle(color: _brandInk, fontWeight: FontWeight.w700)),
        ]),
      ),
    ),
  );
}

class _StoreIdentity extends StatelessWidget {
  const _StoreIdentity();

  @override
  Widget build(BuildContext context) {
    final logo = PreviewSettings.logo;
    final name = PreviewSettings.brand;
    if (logo == null && name.isEmpty) return const SizedBox.shrink();
    return Padding(
      padding: const EdgeInsets.fromLTRB(3, 0, 3, 8),
      child: Row(children: [
        if (logo != null) ...[
          ClipRRect(
            borderRadius: BorderRadius.circular(5),
            child: Image.memory(logo, width: 19, height: 19, fit: BoxFit.contain,
              gaplessPlayback: true, errorBuilder: (_, _, _) => const SizedBox.shrink()),
          ),
          const SizedBox(width: 6),
        ],
        Flexible(child: Text(name.isEmpty ? 'FullMart demo' : name,
          overflow: TextOverflow.ellipsis, maxLines: 1,
          style: const TextStyle(color: Color(0xff41516a), fontSize: 12, fontWeight: FontWeight.w700))),
      ]),
    );
  }
}

class ShotlinBanner extends StatelessWidget {
  const ShotlinBanner(this.module, {super.key});
  final String module;

  static const _title = {
    'grocery': 'Build your grocery app',
    'restaurant': 'Build your food ordering app',
    'services': 'Build your service booking app',
    'ecommerce': 'Build your online shop',
    'pharmacy': 'Build your pharmacy app',
    'rides': 'Build your ride booking app',
  };

  @override
  Widget build(BuildContext context) => Padding(
    padding: const EdgeInsets.only(top: 12, bottom: 8),
    child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
      const _StoreIdentity(),
      Semantics(button: true, child: Material(
        color: Colors.white,
        shape: RoundedRectangleBorder(
          side: const BorderSide(color: Color(0xffdbe4f1)),
          borderRadius: BorderRadius.circular(18),
        ),
        clipBehavior: Clip.antiAlias,
        child: InkWell(
          onTap: () => showShotlinContact(context),
          child: LayoutBuilder(builder: (context, bounds) => Row(children: [
            Expanded(child: Padding(
              padding: const EdgeInsets.fromLTRB(14, 13, 5, 13),
              child: Column(mainAxisSize: MainAxisSize.min, crossAxisAlignment: CrossAxisAlignment.start, children: [
                Row(mainAxisSize: MainAxisSize.min, children: [
                  Image.asset('$_art/shotlin.png', width: 22, height: 22, excludeFromSemantics: true),
                  const SizedBox(width: 6),
                  const Text('Shotlin', style: TextStyle(color: _brandInk, fontSize: 12, fontWeight: FontWeight.w800)),
                ]),
                const SizedBox(height: 8),
                Text(_title[module]!, style: const TextStyle(
                  color: _brandInk, fontSize: 17, fontWeight: FontWeight.w800, height: 1.15,
                )),
                const SizedBox(height: 8),
                const Row(mainAxisSize: MainAxisSize.min, children: [
                  Flexible(child: Text('Meet the founders', style: TextStyle(color: _link, fontSize: 12, fontWeight: FontWeight.w700))),
                  SizedBox(width: 4),
                  Icon(Icons.arrow_outward_rounded, color: _link, size: 13),
                ]),
              ]),
            )),
            SizedBox(
              width: (bounds.maxWidth * .42).clamp(0.0, 182.0).toDouble(),
              height: 126,
              child: Stack(alignment: Alignment.bottomCenter, children: [
                Positioned.fill(
                  left: 10, top: 13, right: 9,
                  child: DecoratedBox(decoration: BoxDecoration(
                    color: const Color(0xffedf3fd),
                    borderRadius: const BorderRadius.vertical(top: Radius.circular(58)),
                  )),
                ),
                Padding(
                  padding: const EdgeInsets.fromLTRB(5, 9, 7, 0),
                  child: Image.asset('$_art/founders.webp', fit: BoxFit.contain,
                    alignment: Alignment.bottomCenter, semanticLabel: 'The two Shotlin founders'),
                ),
              ]),
            ),
          ])),
        ),
      )),
    ]),
  );
}

class ShotlinBannerGallery extends StatelessWidget {
  const ShotlinBannerGallery({super.key});

  static const _stores = {
    'grocery': 'Grocery',
    'restaurant': 'Food',
    'services': 'Services',
    'ecommerce': 'Shop',
    'pharmacy': 'Medical',
    'rides': 'Rides',
  };

  @override
  Widget build(BuildContext context) => Scaffold(
    backgroundColor: const Color(0xfff2f5fa),
    body: SafeArea(child: SingleChildScrollView(
      padding: const EdgeInsets.all(24),
      child: Center(child: ConstrainedBox(
        constraints: const BoxConstraints(maxWidth: 970),
        child: LayoutBuilder(builder: (context, constraints) {
          final tileWidth = constraints.maxWidth >= 560 ? (constraints.maxWidth - 18) / 2 : constraints.maxWidth;
          return Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
            Row(children: [
              Image.asset('$_art/shotlin.png', width: 32, height: 32, excludeFromSemantics: true),
              const SizedBox(width: 9),
              const Expanded(child: Text('Shotlin banners', style: TextStyle(fontSize: 28, color: _brandInk, fontWeight: FontWeight.w800))),
            ]),
            const SizedBox(height: 7),
            const Text('These cards sit below the main content in each FullMart store. Tap a card to meet the founders and contact Shotlin.',
              style: TextStyle(fontSize: 14, color: Color(0xff4d5a70))),
            const SizedBox(height: 20),
            Wrap(spacing: 18, runSpacing: 12, children: [
              for (final store in _stores.entries)
                SizedBox(width: tileWidth, child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                  Text(store.value, style: const TextStyle(color: _brandInk, fontSize: 13, fontWeight: FontWeight.w800)),
                  ShotlinBanner(store.key),
                ])),
            ]),
          ]);
        }),
      )),
    )),
  );
}
