import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';

void main() => runApp(const IFinanceApp());

const _canvas = Color(0xFFF6F9F8);
const _surface = Colors.white;
const _ink = Color(0xFF172B2B);
const _muted = Color(0xFF758481);
const _navInactive = Color(0xFF667572);
const _accent = Color(0xFF168C88);
const _accentDark = Color(0xFF116E6B);
const _accentSoft = Color(0xFFE6F5F2);
const _line = Color(0xFFE8EEEC);

enum IFinanceSection {
  home('Главная', Icons.home_outlined),
  history('История', Icons.receipt_long_outlined),
  charts('Графики', Icons.bar_chart_outlined),
  settings('Настройки и профиль', Icons.settings_outlined);

  const IFinanceSection(this.title, this.icon);
  final String title;
  final IconData icon;
}

class IFinanceApp extends StatelessWidget {
  const IFinanceApp({super.key, this.wideNavigationOverride});

  /// Allows widget tests to exercise web navigation on non-web test hosts.
  final bool? wideNavigationOverride;

  @override
  Widget build(BuildContext context) => MaterialApp(
    title: 'IFinance',
    debugShowCheckedModeBanner: false,
    theme: ThemeData(
      useMaterial3: true,
      scaffoldBackgroundColor: _canvas,
      colorScheme: const ColorScheme.light(
        primary: _accent,
        onPrimary: _ink,
        secondary: _accent,
        surface: _surface,
        onSurface: _ink,
        outline: _line,
      ),
      appBarTheme: const AppBarTheme(
        backgroundColor: _surface,
        foregroundColor: _ink,
        elevation: 0,
        surfaceTintColor: Colors.transparent,
      ),
      textTheme: ThemeData.light().textTheme.apply(
        bodyColor: _ink,
        displayColor: _ink,
      ),
    ),
    home: _SectionShell(wideNavigationOverride: wideNavigationOverride),
  );
}

class _SectionShell extends StatefulWidget {
  const _SectionShell({this.wideNavigationOverride});

  final bool? wideNavigationOverride;

  @override
  State<_SectionShell> createState() => _SectionShellState();
}

class _SectionShellState extends State<_SectionShell> {
  IFinanceSection _selected = IFinanceSection.home;

  void _select(IFinanceSection section) => setState(() => _selected = section);

  @override
  Widget build(BuildContext context) => LayoutBuilder(
    builder: (context, constraints) {
      final wide =
          widget.wideNavigationOverride ??
          (kIsWeb && constraints.maxWidth >= 700);
      return Scaffold(
        body: SafeArea(
          bottom: !wide,
          child: Row(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              if (wide) _WideNavigation(selected: _selected, onSelect: _select),
              Expanded(
                child: _SectionContent(section: _selected, wide: wide),
              ),
            ],
          ),
        ),
        bottomNavigationBar: wide
            ? null
            : _CompactNavigation(selected: _selected, onSelect: _select),
      );
    },
  );
}

class _WideNavigation extends StatelessWidget {
  const _WideNavigation({required this.selected, required this.onSelect});

  final IFinanceSection selected;
  final ValueChanged<IFinanceSection> onSelect;

  @override
  Widget build(BuildContext context) => Container(
    width: 244,
    height: double.infinity,
    decoration: const BoxDecoration(
      color: _surface,
      border: Border(right: BorderSide(color: _line)),
    ),
    padding: const EdgeInsets.fromLTRB(18, 30, 18, 20),
    child: Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        const Padding(
          padding: EdgeInsets.fromLTRB(12, 0, 8, 28),
          child: _Brand(compact: false),
        ),
        Expanded(
          child: SingleChildScrollView(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                for (final section in IFinanceSection.values)
                  _WideNavButton(
                    section: section,
                    selected: selected == section,
                    onPressed: () => onSelect(section),
                  ),
              ],
            ),
          ),
        ),
      ],
    ),
  );
}

class _WideNavButton extends StatelessWidget {
  const _WideNavButton({
    required this.section,
    required this.selected,
    required this.onPressed,
  });

  final IFinanceSection section;
  final bool selected;
  final VoidCallback onPressed;

  @override
  Widget build(BuildContext context) => Padding(
    padding: const EdgeInsets.only(bottom: 5),
    child: Semantics(
      button: true,
      selected: selected,
      child: Material(
        color: selected ? _accentSoft : Colors.transparent,
        borderRadius: BorderRadius.circular(12),
        child: InkWell(
          key: ValueKey('section-nav-${section.name}'),
          borderRadius: BorderRadius.circular(12),
          onTap: onPressed,
          child: Padding(
            padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 12),
            child: Row(
              children: [
                Icon(
                  section.icon,
                  size: 20,
                  color: selected ? _accentDark : _navInactive,
                ),
                const SizedBox(width: 13),
                Expanded(
                  child: Text(
                    section.title,
                    softWrap: true,
                    style: TextStyle(
                      color: selected ? _accentDark : _navInactive,
                      fontSize: 13,
                      fontWeight: FontWeight.w600,
                    ),
                  ),
                ),
              ],
            ),
          ),
        ),
      ),
    ),
  );
}

class _CompactNavigation extends StatelessWidget {
  const _CompactNavigation({required this.selected, required this.onSelect});

  final IFinanceSection selected;
  final ValueChanged<IFinanceSection> onSelect;

  @override
  Widget build(BuildContext context) => Material(
    color: _surface,
    child: SafeArea(
      top: false,
      child: Container(
        height: 96,
        decoration: const BoxDecoration(
          border: Border(top: BorderSide(color: _line)),
        ),
        padding: const EdgeInsets.fromLTRB(7, 7, 7, 5),
        child: Row(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            for (final section in IFinanceSection.values)
              Expanded(
                child: _CompactNavButton(
                  section: section,
                  selected: selected == section,
                  onPressed: () => onSelect(section),
                ),
              ),
          ],
        ),
      ),
    ),
  );
}

class _CompactNavButton extends StatelessWidget {
  const _CompactNavButton({
    required this.section,
    required this.selected,
    required this.onPressed,
  });

  final IFinanceSection section;
  final bool selected;
  final VoidCallback onPressed;

  @override
  Widget build(BuildContext context) => Semantics(
    button: true,
    selected: selected,
    child: Material(
      color: selected ? _accentSoft : Colors.transparent,
      borderRadius: BorderRadius.circular(10),
      child: InkWell(
        key: ValueKey('section-nav-${section.name}'),
        borderRadius: BorderRadius.circular(10),
        onTap: onPressed,
        child: Padding(
          padding: const EdgeInsets.symmetric(horizontal: 2, vertical: 7),
          child: Column(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              Icon(
                section.icon,
                size: 20,
                color: selected ? _accentDark : _navInactive,
              ),
              const SizedBox(height: 3),
              Text(
                section.title,
                textAlign: TextAlign.center,
                softWrap: true,
                maxLines: 3,
                overflow: TextOverflow.visible,
                style: TextStyle(
                  height: 1.08,
                  fontSize: 12,
                  fontWeight: selected ? FontWeight.w700 : FontWeight.w500,
                  color: selected ? _accentDark : _navInactive,
                ),
              ),
            ],
          ),
        ),
      ),
    ),
  );
}

class _SectionContent extends StatelessWidget {
  const _SectionContent({required this.section, required this.wide});

  final IFinanceSection section;
  final bool wide;

  @override
  Widget build(BuildContext context) => Column(
    crossAxisAlignment: CrossAxisAlignment.stretch,
    children: [
      if (!wide)
        Container(
          color: _surface,
          padding: const EdgeInsets.symmetric(horizontal: 19, vertical: 15),
          child: const _Brand(compact: true),
        ),
      Expanded(
        child: SingleChildScrollView(
          padding: EdgeInsets.fromLTRB(wide ? 48 : 20, 32, wide ? 48 : 20, 32),
          child: ConstrainedBox(
            constraints: const BoxConstraints(maxWidth: 1120),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  section.title,
                  key: const ValueKey('section-heading'),
                  style: Theme.of(context).textTheme.headlineMedium?.copyWith(
                    fontSize: wide ? 32 : 26,
                    fontWeight: FontWeight.w700,
                    letterSpacing: -0.5,
                  ),
                ),
                const SizedBox(height: 22),
                if (section == IFinanceSection.history)
                  const _HistoryPlaceholder()
                else
                  const SizedBox.shrink(),
              ],
            ),
          ),
        ),
      ),
    ],
  );
}

class _HistoryPlaceholder extends StatelessWidget {
  const _HistoryPlaceholder();

  @override
  Widget build(BuildContext context) => Container(
    width: double.infinity,
    padding: const EdgeInsets.all(24),
    decoration: BoxDecoration(
      color: _surface,
      border: Border.all(color: _line),
      borderRadius: BorderRadius.circular(16),
    ),
    child: const Text(
      'Тестовый экран «История»',
      style: TextStyle(fontSize: 16, color: _muted),
    ),
  );
}

class _Brand extends StatelessWidget {
  const _Brand({required this.compact});

  final bool compact;

  @override
  Widget build(BuildContext context) => Row(
    mainAxisSize: MainAxisSize.min,
    children: [
      CustomPaint(
        size: Size.square(compact ? 32 : 38),
        painter: _CoinPainter(),
      ),
      const SizedBox(width: 10),
      Flexible(
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(
              'IFinance',
              style: TextStyle(
                color: _ink,
                fontSize: compact ? 18 : 21,
                fontWeight: FontWeight.w800,
                letterSpacing: -0.7,
              ),
            ),
          ],
        ),
      ),
    ],
  );
}

class _CoinPainter extends CustomPainter {
  // Drawn from work/task-001/coin.svg, the approved IFinance mark.
  @override
  void paint(Canvas canvas, Size size) {
    final scale = size.width / 48;
    canvas.save();
    canvas.scale(scale);
    final accent = Paint()..color = _accent;
    final outer = Paint()
      ..color = const Color(0xFFE5F5F2)
      ..style = PaintingStyle.fill;
    final stroke = Paint()
      ..color = _accent
      ..style = PaintingStyle.stroke
      ..strokeWidth = 2;
    canvas.drawCircle(const Offset(24, 24), 21, outer);
    canvas.drawCircle(const Offset(24, 24), 21, stroke);
    stroke
      ..color = _accent.withValues(alpha: .24)
      ..strokeWidth = 1;
    canvas.drawCircle(const Offset(24, 24), 16, stroke);
    stroke
      ..color = _accent
      ..strokeWidth = 2.5
      ..strokeCap = StrokeCap.round
      ..strokeJoin = StrokeJoin.round;
    final graph = Path()
      ..moveTo(13, 30)
      ..lineTo(18, 30)
      ..lineTo(22, 21)
      ..lineTo(27, 27)
      ..lineTo(30, 23)
      ..lineTo(35, 23);
    canvas.drawPath(graph, stroke);
    canvas.drawCircle(const Offset(35, 23), 2, accent);
    canvas.restore();
  }

  @override
  bool shouldRepaint(covariant _CoinPainter oldDelegate) => false;
}
