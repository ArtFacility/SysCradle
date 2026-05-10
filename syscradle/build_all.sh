#!/bin/bash

# SysCradle Build Orchestrator
# This script cleans, builds, and packages the application.

set -e

echo "🧹 Cleaning old builds..."
make clean

echo "🛠️ Building binary..."
make build

echo "📦 Packaging as AppImage..."
make appimage

echo "✨ All tasks completed successfully!"
