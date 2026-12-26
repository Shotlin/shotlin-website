// Applies run-time palette roles to the staged mockup's existing style tokens.
import 'dart:io';

import 'package:analyzer/dart/analysis/utilities.dart';
import 'package:analyzer/dart/ast/ast.dart';
import 'package:analyzer/dart/ast/visitor.dart';

const roles = <String, Map<String, String>>{
  'G': {'accent':'action','accentDark':'dark','mint':'tint','mint2':'soft','border':'border','border2':'line','canvas':'surface','line':'line','line2':'soft','well':'soft','payBlue':'action'},
  'K': {'blue':'action','blueTint':'soft','blueLine':'border'},
  'PT': {'accent':'action','accentDark':'dark','mint':'tint','mintBorder':'border','canvas':'surface','line':'line','line2':'line','hair':'soft'},
  'FoodC': {'accent':'action','accentDark':'dark','blush':'tint','blushBorder':'border','pinkSoft':'tint','canvas':'surface','line':'line','lineSoft':'soft','fieldBorder':'line','usualBg':'soft','usualBorder':'border'},
  'Sh': {'navy':'dark','primary':'action','yellow':'highlight','tint':'tint','tintLine':'border','canvas':'surface','well':'soft','line':'line','line2':'soft'},
  'Svc': {'accent':'action','accentDark':'dark','cream':'tint','well':'soft','wellSoft':'surface','page':'surface','border':'border','line':'line','lineSoft':'soft','dash':'border','hi':'highlight'},
  'Rd': {'yellow':'highlight','yellowSoft':'tint','yellowLine':'border','page':'surface','line':'line','line2':'line','field':'soft'},
};

// Replace the fixed checkout/navigation accents that the mockup defines inline.
const literals = <String, Map<String, String>>{
  'grocery': {'0xff36ae5c':'action','0xff239349':'dark','0xff1e5bff':'action','0xff3c7dff':'action','0xff1749e0':'dark','0xff2b5cb8':'action','0xff22914a':'action','0xff25a653':'action'},
  'ecommerce': {'0xff0b1f5c':'dark','0xff001f5f':'action'},
};

typedef Edit = (int start, int end, String replacement);

class ThemeEdits extends RecursiveAstVisitor<void> {
  ThemeEdits(this.module);
  final String module;
  final edits = <int, Edit>{};

  void add(int from, int to, String value) => edits[from] = (from, to, value);

  void runtime(AstNode node) {
    for (AstNode? parent = node; parent != null; parent = parent.parent) {
      final keyword = switch (parent) {
        InstanceCreationExpression() => parent.keyword,
        TypedLiteral() => parent.constKeyword,
        VariableDeclarationList() => parent.keyword,
        _ => null,
      };
      if (keyword?.lexeme == 'const') {
        add(keyword!.offset, keyword.end, parent is VariableDeclarationList ? 'final' : '');
      }
      if (parent is FunctionBody) break;
    }
  }

  @override
  void visitPrefixedIdentifier(PrefixedIdentifier node) {
    final owner = node.prefix.name;
    final label = node.identifier.name;
    final role = roles[owner]?[label];
    if (node.thisOrAncestorOfType<FormalParameter>() != null) return;
    if (owner == 'K' && label == 'blueGrad') {
      runtime(node);
      add(node.offset, node.end, "PreviewSettings.actionGradient(K.blueGrad)");
    } else if (role != null) {
      runtime(node);
      add(node.offset, node.end, "PreviewSettings.tone('$role', $owner.$label)");
    }
    super.visitPrefixedIdentifier(node);
  }

  @override
  void visitInstanceCreationExpression(InstanceCreationExpression node) {
    final raw = node.toSource();
    final match = RegExp(r'^(?:const\s+)?Color\((0x[0-9a-fA-F]{8})\)$').firstMatch(raw);
    final role = literals[module]?[match?.group(1)?.toLowerCase()];
    if (role != null && node.thisOrAncestorOfType<FormalParameter>() == null) {
      runtime(node);
      add(node.offset, node.end, "PreviewSettings.tone('$role', Color(${match!.group(1)}))");
      return;
    }
    super.visitInstanceCreationExpression(node);
  }
}

void main(List<String> args) {
  final lib = Directory('${args.single}/lib/fullmart');
  for (final entry in Directory('${lib.path}/modules').listSync(recursive: true)) {
    if (entry is! File || !entry.path.endsWith('.dart')) continue;
    final relative = entry.path.substring(lib.path.length + 1);
    final parts = relative.split('/');
    if (!parts.any((part) => part == 'screens' || part == 'widgets')) continue;
    final source = entry.readAsStringSync();
    final tree = parseString(content: source, throwIfDiagnostics: false).unit;
    final visitor = ThemeEdits(parts[1]);
    tree.accept(visitor);
    if (visitor.edits.isEmpty) continue;
    final edits = visitor.edits.values.toList()..sort((a, b) => b.$1.compareTo(a.$1));
    var result = source;
    for (final (start, end, replacement) in edits) {
      result = result.replaceRange(start, end, replacement);
    }
    if (!source.contains('preview_settings.dart')) {
      final prefix = List.filled(parts.length - 1, '../').join();
      result = "import '${prefix}preview_settings.dart';\n" + result;
    }
    entry.writeAsStringSync(result);
  }
}
