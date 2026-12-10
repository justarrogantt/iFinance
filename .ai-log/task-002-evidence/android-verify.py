import json
import subprocess
import time
import xml.etree.ElementTree as ET
from pathlib import Path

ADB = ["adb", "-s", "emulator-5554"]
OUT = Path(__file__).parent
SECTIONS = [
    ("home", "Главная", 148, 2215),
    ("history", "История", 410, 2215),
    ("charts", "Графики", 670, 2215),
    ("settings", "Настройки и профиль", 930, 2215),
    ("home-return", "Главная", 148, 2215),
]
results = []

for slug, label, x, y in SECTIONS:
    subprocess.run(ADB + ["shell", "input", "tap", str(x), str(y)], check=True)
    time.sleep(0.5)

    screenshot = subprocess.run(
        ADB + ["exec-out", "screencap", "-p"], check=True, stdout=subprocess.PIPE
    ).stdout
    (OUT / f"android-{slug}.png").write_bytes(screenshot)

    subprocess.run(
        ADB + ["shell", "uiautomator", "dump", "/sdcard/task002-window.xml"],
        check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
    )
    xml = subprocess.run(
        ADB + ["shell", "cat", "/sdcard/task002-window.xml"],
        check=True, capture_output=True, text=True,
    ).stdout
    root = ET.fromstring(xml)
    nodes = list(root.iter("node"))

    # The screen heading must be its own semantic node; the nav button also
    # contains its label and must not satisfy this assertion accidentally.
    heading = any(
        node.get("class") == "android.view.View" and node.get("content-desc") == label
        for node in nodes
    )
    selected_tab = any(
        node.get("class") == "android.widget.Button"
        and node.get("selected") == "true"
        and label in (node.get("content-desc") or "")
        for node in nodes
    )
    history_placeholder = any(
        node.get("class") == "android.view.View"
        and node.get("content-desc") == "Тестовый экран «История»"
        for node in nodes
    )
    result = {
        "section": label,
        "tap": [x, y],
        "heading_visible": heading,
        "selected_tab": selected_tab,
        "history_placeholder_visible": history_placeholder,
    }
    if not heading or not selected_tab:
        raise AssertionError(f"Section did not activate correctly: {result}")
    if (label == "История") != history_placeholder:
        raise AssertionError(f"History placeholder mismatch: {result}")
    results.append(result)

report = {
    "device": "emulator-5554 / Pixel_6a_agent_test",
    "android_release": "17",
    "package": "org.ifinance.ifinance",
    "screen": "1080x2400 @ 420 dpi",
    "taps": results,
}
(OUT / "android-verify.json").write_text(json.dumps(report, ensure_ascii=False, indent=2))
(OUT / "android-accessibility.txt").write_text(
    "\n".join(
        f"{item['section']}: heading={item['heading_visible']}, "
        f"selected tab={item['selected_tab']}, "
        f"History placeholder={item['history_placeholder_visible']}"
        for item in results
    ) + "\n"
)
print(json.dumps(report, ensure_ascii=False, indent=2))
