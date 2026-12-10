# Клиент IFinance

Общая Flutter-оболочка TASK-002 для Android, iOS и веба. По умолчанию открывается «Главная». В разделе «История» появляется надпись `Тестовый экран «История»`. «Графики» и «Настройки и профиль» показывают заголовки разделов.

## Запуск

Команды выполняются из `client/`. Для этой задачи использовались Flutter 3.47.7 и Dart 3.13.5. Сначала выполните `flutter pub get`.

### Веб в Thorium

```sh
CHROME_EXECUTABLE=/usr/bin/thorium-browser flutter run -d chrome
```

Запуск готовой сборки через локальный сервер, когда нужно открыть её в уже работающем Thorium:

```sh
flutter build web
python3 -m http.server 8000 --bind 127.0.0.1 --directory build/web
```

Откройте `http://127.0.0.1:8000`. Широкое окно показывает навигацию слева, узкое — снизу.

### Android

Загрузите эмулятор с Android SDK и найдите его идентификатор через `flutter devices`. Для предоставленного эмулятора:

```sh
flutter run -d emulator-5554
flutter build apk --debug
flutter test integration_test -d emulator-5554
```

Debug APK создаётся в `build/app/outputs/flutter-apk/app-debug.apk`.

### iOS

На Mac с настроенным Xcode запустите симулятор, убедитесь через `flutter doctor -v`, что среда готова, и выберите ID симулятора из `flutter devices`.

```sh
open -a Simulator
flutter devices
flutter build ios --simulator
flutter run -d <ID_СИМУЛЯТОРА>
flutter test integration_test -d <ID_СИМУЛЯТОРА>
```

Для физического устройства откройте `ios/Runner.xcworkspace` и настройте команду подписи для Runner в Xcode. Проверка iOS ожидает Mac и Xcode.

## Сценарий проверки

В начальном состоянии видна «Главная». Нажмите «История» и проверьте отдельную надпись тестового экрана, затем откройте «Графики» и «Настройки и профиль». Вернитесь на «Главную». Сопоставьте активное выделение, знак-монету и расположение навигации с [макетами TASK-001](../work/task-001/README.md).

```sh
dart format --output=none --set-exit-if-changed lib test integration_test
flutter analyze
flutter test
```

Результаты проверок и статус приёмки описаны в [журнале TASK-002](../.ai-log/TASK-002.md).
