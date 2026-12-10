import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';

import 'package:ifinance/main.dart';

void main() {
  const sections = <(String, String)>[
    ('home', 'Главная'),
    ('history', 'История'),
    ('charts', 'Графики'),
    ('settings', 'Настройки и профиль'),
  ];

  for (final wide in [false, true]) {
    testWidgets('${wide ? 'wide' : 'compact'} navigation opens all sections', (
      tester,
    ) async {
      tester.view.physicalSize = wide
          ? const Size(1280, 900)
          : const Size(390, 844);
      tester.view.devicePixelRatio = 1;
      addTearDown(tester.view.resetPhysicalSize);
      addTearDown(tester.view.resetDevicePixelRatio);
      await tester.pumpWidget(IFinanceApp(wideNavigationOverride: wide));

      expect(
        tester.widget<Text>(find.byKey(const ValueKey('section-heading'))).data,
        'Главная',
      );
      for (final (name, title) in sections) {
        await tester.tap(find.byKey(ValueKey('section-nav-$name')));
        await tester.pumpAndSettle();
        expect(find.byKey(const ValueKey('section-heading')), findsOneWidget);
        expect(
          tester
              .widget<Text>(find.byKey(const ValueKey('section-heading')))
              .data,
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

      final scaffold = tester.widget<Scaffold>(find.byType(Scaffold));
      if (wide) {
        expect(scaffold.bottomNavigationBar, isNull);
      } else {
        expect(scaffold.bottomNavigationBar, isNotNull);
      }
      expect(
        Theme.of(tester.element(find.byType(Scaffold))).colorScheme.primary,
        const Color(0xFF168C88),
      );
    });
  }
}
