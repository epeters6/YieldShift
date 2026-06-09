$ErrorActionPreference = "Stop"

Write-Host "Installing pyinstaller and dependencies..."
python -m pip install pyinstaller
python -m pip install -r requirements.txt

Write-Host "Building YieldShift sidecar..."
python -m PyInstaller --onefile --name yieldshift-sidecar main.py

# Get rust target triple
$rustcOutput = rustc -Vv
$hostLine = $rustcOutput | Select-String "host:"
$targetTriple = $hostLine.ToString().Split(" ")[1].Trim()

Write-Host "Copying to Tauri binaries directory..."
$outDir = "../src-tauri/binaries"
if (!(Test-Path $outDir)) {
    New-Item -ItemType Directory -Force -Path $outDir
}

$outputFile = "$outDir/yieldshift-sidecar-${targetTriple}.exe"
Copy-Item -Path "dist/yieldshift-sidecar.exe" -Destination $outputFile -Force

Write-Host "Build complete: $outputFile"
Write-Host "VERIFICATION CHECK: Binary created at src-tauri/binaries/yieldshift-sidecar-${targetTriple}.exe"
Write-Host "Ensure this matches what Tauri expects during bundling!"
