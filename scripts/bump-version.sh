#!/bin/bash

# Raises the Android versionCode and sets the iOS build number (CURRENT_PROJECT_VERSION) to the same
# value, so both stores share one monotonically increasing build number. Also syncs the Android
# versionName and the iOS MARKETING_VERSION with package.json's version.
# It only edits files: the fastlane lanes commit the result.

APP_DIR="$(cd "$(dirname "$0")/.." && pwd)"
PACKAGE_FILE="$APP_DIR/package.json"
GRADLE_FILE="$APP_DIR/android/app/build.gradle"
PBXPROJ_FILE="$APP_DIR/ios/App/App.xcodeproj/project.pbxproj"

for file in "$PACKAGE_FILE" "$GRADLE_FILE" "$PBXPROJ_FILE"; do
    if [ ! -f "$file" ]; then
        echo "❌ $file not found. Exiting."
        exit 1
    fi
done

PACKAGE_VERSION=$(grep -m 1 -E '^[[:space:]]*"version"[[:space:]]*:' "$PACKAGE_FILE" | sed -E 's/.*"version"[[:space:]]*:[[:space:]]*"([^"]+)".*/\1/')
if [ -z "$PACKAGE_VERSION" ]; then
    echo "❌ version not found in $PACKAGE_FILE. Exiting."
    exit 1
fi

CURRENT_CODE=$(grep -E '^[[:space:]]*versionCode[[:space:]]+[0-9]+' "$GRADLE_FILE" | head -n 1 | grep -oE '[0-9]+$')
if [ -z "$CURRENT_CODE" ]; then
    echo "❌ versionCode not found in $GRADLE_FILE. Exiting."
    exit 1
fi

NEW_CODE=$((CURRENT_CODE + 1))

sed -i '' -E "s/^([[:space:]]*versionCode[[:space:]]+)[0-9]+/\1${NEW_CODE}/" "$GRADLE_FILE"
sed -i '' -E "s/^([[:space:]]*versionName[[:space:]]+)\"[^\"]*\"/\1\"${PACKAGE_VERSION}\"/" "$GRADLE_FILE"
sed -i '' -E "s/(CURRENT_PROJECT_VERSION = )[^;]*;/\1${NEW_CODE};/" "$PBXPROJ_FILE"
sed -i '' -E "s/(MARKETING_VERSION = )[^;]*;/\1${PACKAGE_VERSION};/" "$PBXPROJ_FILE"

echo "✅ Build number: $CURRENT_CODE -> $NEW_CODE (version $PACKAGE_VERSION)"
