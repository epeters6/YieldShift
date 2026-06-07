use std::sync::Arc;
use tokio::sync::Mutex;
use tokio::process::{Command, Child};

#[derive(Clone)]
pub struct SidecarManager {
    ready: Arc<Mutex<bool>>,
    child_process: Arc<Mutex<Option<Child>>>,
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

    pub async fn start(&self) {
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
            for _ in 0..10 {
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
}
