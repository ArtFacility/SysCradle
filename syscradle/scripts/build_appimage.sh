#!/bin/bash

# Exit on error
set -e

APP_NAME="syscradle"
VERSION="0.2.0"
BUILD_DIR="build/bin"
LINUX_DIR="build/linux"
ICON_PATH="build/appicon.png"

echo "🚀 Building SysCradle for Linux..."

# 1. Build the Wails app
wails build -tags webkit2_41

# 2. Check for linuxdeploy
if ! command -v linuxdeploy &> /dev/null; then
    echo "📦 linuxdeploy not found, downloading..."
    curl -L -o linuxdeploy-x86_64.AppImage https://github.com/linuxdeploy/linuxdeploy/releases/download/continuous/linuxdeploy-x86_64.AppImage
    chmod +x linuxdeploy-x86_64.AppImage
    LINUXDEPLOY="./linuxdeploy-x86_64.AppImage"
else
    LINUXDEPLOY="linuxdeploy"
fi

# 3. Create AppImage
echo "🏗️ Creating AppImage..."
export VERSION=$VERSION
export NO_STRIP=1

# Copy icon to match the executable name so linuxdeploy finds it
cp $ICON_PATH build/$APP_NAME.png

$LINUXDEPLOY --appdir AppDir \
    --executable $BUILD_DIR/$APP_NAME \
    --desktop-file $LINUX_DIR/$APP_NAME.desktop \
    --icon-file build/$APP_NAME.png \
    --output appimage

# 4. Cleanup
rm build/$APP_NAME.png
rm -rf AppDir
if [ -f "./linuxdeploy-x86_64.AppImage" ]; then
    rm ./linuxdeploy-x86_64.AppImage
fi

echo "✅ Done! Your AppImage is ready in the current directory."
