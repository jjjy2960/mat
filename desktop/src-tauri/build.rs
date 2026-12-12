fn main() {
    // 화면이 부를 수 있는 명령은 아래 넷뿐
    tauri_build::try_build(tauri_build::Attributes::new().app_manifest(
        tauri_build::AppManifest::new().commands(&["desk_info", "backup_write", "save_file", "open_folder"]),
    ))
    .unwrap();
}
