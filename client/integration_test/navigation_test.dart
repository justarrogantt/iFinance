import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:integration_test/integration_test.dart';
import 'package:ifinance/main.dart';

void main() {
  IntegrationTestWidgetsFlutterBinding.ensureInitialized();

  testWidgets('navigation opens all sections and returns Home', (tester) async {
    await tester.pumpWidget(const IFinanceApp());
    const sections = <(String, String)>[
      ('home', 'Главная'),
      ('history', 'История'),
      ('charts', 'Графики'),
      ('settings', 'Настройки и профиль'),
    ];

    expect(
      tester.widget<Text>(find.byKey(const ValueKey('section-heading'))).data,
      'Главная',
    );
    for (final (name, title) in sections) {
      await tester.tap(find.byKey(ValueKey('section-nav-$name')));
      await tester.pumpAndSettle();
      expect(
        tester.widget<Text>(find.byKey(const ValueKey('section-heading'))).data,
        title,
      );
      if (name == 'history') {
        expect(find.text('Тестовый экран «История»'), findsOneWidget);
      }
    }

    await tester.tap(find.byKey(const ValueKey('section-nav-home')));
    await tester.pumpAndSettle();
    expect(find.text('Тестовый экран «История»'), findsNothing);
    expect(
      tester.widget<Text>(find.byKey(const ValueKey('section-heading'))).data,
      'Главная',
    );
  });
}
