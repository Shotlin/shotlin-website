import 'dart:convert';
import 'dart:typed_data';

import 'package:flutter/material.dart';

class PreviewSettings {
  static Map<String, Color> palette = {};
  static String brand = '';
  static String? _logoSource;
  static Uint8List? logo;
  static bool shopFirst = false;
  static Set<String>? sections;
  static Set<String> services = {};
  static Set<String>? features;
  static void Function(String)? groceryTourScroll;

  static void setLogo(Object? source) {
    if (source == _logoSource) return;
    _logoSource = source is String ? source : null;
    const prefix = 'data:image/png;base64,';
    logo = _logoSource?.startsWith(prefix) == true
        ? base64Decode(_logoSource!.substring(prefix.length))
        : null;
  }

  static Color tone(String role, Color original) => palette[role] ?? original;
  static LinearGradient actionGradient(LinearGradient original) {
    if (palette.isEmpty) return original;
    return LinearGradient(begin: original.begin, end: original.end,
      colors: [tone('action', original.colors.first), tone('dark', original.colors.last)]);
  }
  static bool shows(String section) => sections?.contains(section) ?? true;
  static bool offers(String service) => services.isEmpty ||
    services.contains(service) ||
    (services.contains('AC & appliances') &&
      (service == 'AC service & repair' || service == 'Appliance repair'));
  static bool hasFeature(String feature) => features?.contains(feature) ?? true;
}
