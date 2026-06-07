use serde_json::Value;

#[tauri::command]
pub async fn greet(name: String) -> Result<Value, String> {
    Ok(serde_json::json!({ "message": format!("Hello, {}!", name) }))
}
