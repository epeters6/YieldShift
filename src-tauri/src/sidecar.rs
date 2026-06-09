use std::sync::Arc;
use tokio::sync::Mutex;

#[cfg(debug_assertions)]
use tokio::process::Command;

#[cfg(not(debug_assertions))]
use tauri_plugin_shell::process::CommandEvent;
#[cfg(not(debug_assertions))]
use tauri_plugin_shell::ShellExt;

#[derive(Clone)]
pub struct SidecarManager {
    ready: Arc<Mutex<bool>>,
    #[cfg(debug_assertions)]
    child_process: Arc<Mutex<Option<tokio::process::Child>>>,
    #[cfg(not(debug_assertions))]
    child_process: Arc<Mutex<Option<tauri_plugin_shell::process::CommandChild>>>,
}

impl SidecarManager {
    pub fn new() -> Self {
        Self {
            ready: Arc::new(Mutex::new(false)),
            child_process: Arc::new(Mutex::new(None)),
        }
    }

    pub fn get_sidecar_url(&self) -> String {
        "http://localhost:8008".to_string()
    }

    pub async fn kill(&self) {
        #[cfg(debug_assertions)]
        if let Some(mut child) = self.child_process.lock().await.take() {
            let _ = child.kill().await;
        }

        #[cfg(not(debug_assertions))]
        if let Some(child) = self.child_process.lock().await.take() {
            let _ = child.kill();
        }
    }

    #[cfg(debug_assertions)]
    pub async fn start(&self, _app: &tauri::AppHandle) {
        let mut retries = 0;
        loop {
            let child = Command::new("python")
                .arg("../sidecar/main.py")
                .kill_on_drop(true)
                .spawn();

            if let Ok(c) = child {
                *self.child_process.lock().await = Some(c);
            }

            let mut health_ok = false;
            for _ in 0..30 {
                if let Ok(res) = reqwest::get(format!("{}/health", self.get_sidecar_url())).await {
                    if res.status().is_success() {
                        health_ok = true;
                        break;
                    }
                }
                tokio::time::sleep(tokio::time::Duration::from_secs(1)).await;
            }

            if health_ok {
                *self.ready.lock().await = true;
            } else {
                println!("Sidecar failed to start in dev mode.");
            }

            if let Some(mut child) = self.child_process.lock().await.take() {
                let _ = child.wait().await;
            }
            
            *self.ready.lock().await = false;
            
            if retries >= 3 {
                break;
            }
            retries += 1;
            tokio::time::sleep(tokio::time::Duration::from_secs(2)).await;
        }
    }

    #[cfg(not(debug_assertions))]
    pub async fn start(&self, app: &tauri::AppHandle) {
        use tauri_plugin_dialog::DialogExt;

        let sidecar_command = app
            .shell()
            .sidecar("yieldshift-sidecar")
            .expect("Failed to create sidecar command");
        
        let (mut rx, child) = sidecar_command
            .spawn()
            .expect("Failed to spawn sidecar");

        *self.child_process.lock().await = Some(child);

        tauri::async_runtime::spawn(async move {
            while let Some(event) = rx.recv().await {
                if let CommandEvent::Stdout(line) = event {
                    println!("sidecar: {}", String::from_utf8_lossy(&line));
                }
            }
        });

        let mut health_ok = false;
        for _ in 0..30 {
            if let Ok(res) = reqwest::get(format!("{}/health", self.get_sidecar_url())).await {
                if res.status().is_success() {
                    health_ok = true;
                    break;
                }
            }
            tokio::time::sleep(tokio::time::Duration::from_secs(1)).await;
        }

        if health_ok {
            *self.ready.lock().await = true;
        } else {
            let app_handle = app.clone();
            app.dialog().message("YieldShift sidecar failed to start. Please reinstall.").show(move |_| {
                app_handle.exit(1);
            });
        }
    }
}
