use std::fs;
use std::path::PathBuf;

fn data_dir() -> PathBuf {
    dirs::home_dir()
        .expect("could not find home directory")
        .join(".prompty")
}

#[tauri::command]
fn ensure_data_dir() -> Result<String, String> {
    let dir = data_dir();
    fs::create_dir_all(dir.join("icons")).map_err(|e| e.to_string())?;
    Ok(dir.to_string_lossy().to_string())
}

#[tauri::command]
fn get_data_dir() -> String {
    data_dir().to_string_lossy().to_string()
}

#[tauri::command]
fn save_icon(source_path: String, project_id: String, extension: String) -> Result<String, String> {
    let filename = format!("{}.{}", project_id, extension);
    let dest = data_dir().join("icons").join(&filename);
    fs::copy(&source_path, &dest).map_err(|e| e.to_string())?;
    Ok(dest.to_string_lossy().to_string())
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_clipboard_manager::init())
        .plugin(tauri_plugin_fs::init())
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_shell::init())
        .invoke_handler(tauri::generate_handler![
            ensure_data_dir,
            get_data_dir,
            save_icon,
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
