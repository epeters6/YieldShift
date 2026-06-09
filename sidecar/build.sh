#!/bin/bash
set -e

echo "Installing pyinstaller and dependencies..."
python -m pip install pyinstaller
python -m pip install -r requirements.txt

echo "Building YieldShift sidecar..."
python -m PyInstaller --onefile --name yieldshift-sidecar main.py

# Get rust target triple
TARGET_TRIPLE=$(rustc -Vv | grep host | awk '{print $2}')

echo "Copying to Tauri binaries directory..."
mkdir -p ../src-tauri/binaries
OUTPUT_FILE="../src-tauri/binaries/yieldshift-sidecar-${TARGET_TRIPLE}"
cp dist/yieldshift-sidecar "$OUTPUT_FILE"

echo "Build complete: $OUTPUT_FILE"
