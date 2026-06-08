use serde_json::Value;

#[tauri::command]
pub async fn greet(name: String) -> Result<Value, String> {
    Ok(serde_json::json!({ "message": format!("Hello, {}!", name) }))
}

#[tauri::command]
pub async fn get_earnings_history(hours: u32) -> Result<serde_json::Value, String> {
    let url = format!("http://localhost:8008/yield/ionet/history?hours={}", hours);
    let client = reqwest::Client::new();
    let response = client.get(&url).send().await.map_err(|e| e.to_string())?;
    let json: serde_json::Value = response.json().await.map_err(|e| e.to_string())?;
    Ok(json)
}
