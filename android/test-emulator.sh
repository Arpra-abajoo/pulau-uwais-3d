#!/usr/bin/env bash
set -euo pipefail
APK=android/app/build/outputs/apk/release/app-release.apk
adb install "$APK"
adb shell am start -n id.pulauuwais.game/.MainActivity
sleep 35
adb shell dumpsys activity activities | grep -F id.pulauuwais.game
adb shell uiautomator dump /sdcard/window.xml >/dev/null
adb pull /sdcard/window.xml /tmp/window.xml >/dev/null
cat /tmp/window.xml
if grep -qiE 'Web page not available|ERR_INTERNET_DISCONNECTED|ERR_NAME_NOT_RESOLVED' /tmp/window.xml; then exit 1; fi
if ! grep -qiE 'Orang tua|Petualangan|Mini Game' /tmp/window.xml; then echo 'Game home text not detected'; exit 1; fi
adb install -r "$APK"
adb shell am force-stop id.pulauuwais.game
adb shell am start -n id.pulauuwais.game/.MainActivity
