# ⚡ YieldShift — Automatic DePIN Yield Optimizer

YieldShift is an autonomous yield optimizer for Decentralized Physical Infrastructure Networks (DePIN). It continuously monitors your hardware and polls network earnings rates across multiple protocols, effortlessly bridging and redeploying resources to the most profitable queue in real-time.

### Security Model
YieldShift is built for maximum security and user sovereignty:
- **Non-custodial design:** YieldShift never takes custody of your funds or hardware.
- **Local-only storage:** All historical earnings and telemetry data are saved to a local SQLite database on your machine.
- **No telemetry:** The app does not phone home to any central servers.
- **Open-source Rust core:** Built on the secure Tauri framework.
- **Private keys:** Your private keys never leave your local wallet environment.

### Supported Protocols
| Protocol | Status |
|----------|--------|
| io.net   | ✅     |
| Nosana   | ✅     |
| Akash    | (v2)   |
| Filecoin | (v2)   |
| Render   | (v2)   |

## Installation
*(Download links for Windows, macOS, and Linux will be available upon the v0.1.0 release)*

## Architecture

```
+-------------------------------------------------------+
|  System D: React Frontend (Tauri Dashboard)           |
+-------------------------------------------------------+
                           |
                     HTTP Polling (localhost:8008)
                           v
+-------------------------------------------------------+
|  System C: Python FastAPI Sidecar                     |
|  - SQLite Persistence                                 |
|  - Background Job Polling                             |
+-------------------------------------------------------+
         |                                     |
   API Polling                           RPC Polling
         v                                     v
+------------------+                 +------------------+
|  System A: io.net|                 | System B: Nosana |
+------------------+                 +------------------+
```

## Development Setup

> [!WARNING]
> **CRITICAL: Sidecar Build Order**  
> The Python sidecar binary **MUST** be built BEFORE running the Tauri build. If you skip Step 1, Tauri will fail to bundle the external binary.

1. **Build the Python Sidecar**  
   PyInstaller is used to package the Python backend into a single executable.
   - **Windows:** Run `cd sidecar && .\build.ps1`
   - **macOS/Linux:** Run `cd sidecar && ./build.sh`

2. **Install Node Dependencies**
   ```bash
   pnpm install
   ```

3. **Start the Development Environment**
   YieldShift uses Tauri's debug assertions to automatically launch the raw python script during development, bypassing the PyInstaller binary for fast iteration!
   ```bash
   pnpm tauri dev
   ```

## Contributing
Pull requests and issues are welcome! Please ensure you test changes across both the React frontend and the Python sidecar.

## License
MIT License
