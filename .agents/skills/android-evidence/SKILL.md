---
name: android-evidence
description: Build, install and run an Android app with adb, then capture screenshots, logcat and tricky states (rotation, process death, dark mode) as evidence.
---
# Android evidence

Set `PKG` (applicationId) and `ACT` (launcher activity) for this project first.

```bash
adb devices                                   # need one "device"; else: emulator -list-avds; emulator -avd <name> &
./gradlew :app:installDebug
adb shell am start -n "$PKG/$ACT"
mkdir -p docs/evidence
adb exec-out screencap -p > docs/evidence/<ID>-<state>.png
adb logcat -c                                 # before the action; after it:
adb logcat -d --pid="$(adb shell pidof "$PKG")" > docs/evidence/<ID>.log
```

States: dark mode `adb shell cmd uimode night yes|no`; large font `adb shell settings put system font_scale 1.3`
(reset to 1.0); rotation; process death: background the app, `adb shell am kill "$PKG"`, reopen.
Crash: `adb logcat -d | grep -A30 'FATAL EXCEPTION'`. API level: `adb shell getprop ro.build.version.sdk`.

Instrumented tests (`connectedDebugAndroidTest`) uninstall the app when they finish, which wipes its data;
reinstall before capturing again. Review checks worth adding to `reviewing-code` for Android projects:
strings in resources, no main-thread DB/IO, Room schema changes ship a `Migration` + test.
