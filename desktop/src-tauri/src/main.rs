// 서가 목록 작성 — 전용 프로그램판
// 같은 HTML(src/서가목록작성.html)을 그대로 띄우고, 브라우저로는 어려운 세 가지만 더한다.
//   1) 자동 백업: 바뀔 때마다 문서\서가목록작성\자동백업 에 작업 파일을 쓰고, 날짜별 사본을 14개까지 남긴다.
//   2) 내보내기: 엑셀·작업 파일을 저장 창 없이 문서\서가목록작성\내보내기 에 바로 저장한다.
//   3) 폴더 열기: 위 두 폴더를 탐색기로 연다.
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use base64::Engine;
use std::fs;
use std::path::PathBuf;
use tauri::Manager;

const KEEP_DAYS: usize = 14;

fn base(app: &tauri::AppHandle) -> Result<PathBuf, String> {
    let d = app
        .path()
        .document_dir()
        .or_else(|_| app.path().app_data_dir())
        .map_err(|e| e.to_string())?;
    Ok(d.join("서가목록작성"))
}

fn ensure(p: &PathBuf) -> Result<(), String> {
    fs::create_dir_all(p).map_err(|e| format!("폴더를 만들지 못했습니다: {} ({})", p.display(), e))
}

/// 파일 이름에서 폴더를 벗어나거나 Windows가 받지 않는 글자를 없앤다.
fn safe_name(name: &str) -> String {
    let s: String = name
        .chars()
        .map(|c| if "\\/:*?\"<>|".contains(c) || c.is_control() { '_' } else { c })
        .collect();
    let s = s.trim().trim_matches('.').to_string();
    if s.is_empty() { "내보내기".into() } else { s }
}

/// 같은 이름이 있으면 " (2)", " (3)"…을 붙인다.
fn free_path(dir: &PathBuf, name: &str) -> PathBuf {
    let p = dir.join(name);
    if !p.exists() {
        return p;
    }
    let (stem, ext) = match name.rfind('.') {
        Some(i) if i > 0 => (&name[..i], &name[i..]),
        _ => (name, ""),
    };
    (2..).map(|n| dir.join(format!("{stem} ({n}){ext}"))).find(|p| !p.exists()).unwrap()
}

#[derive(serde::Serialize)]
struct Info {
    backup: String,
    export: String,
}

#[tauri::command]
fn desk_info(app: tauri::AppHandle) -> Result<Info, String> {
    let b = base(&app)?;
    Ok(Info {
        backup: b.join("자동백업").display().to_string(),
        export: b.join("내보내기").display().to_string(),
    })
}

/// 작업 파일 전체를 자동 백업한다. day는 화면이 보낸 'YYYY-MM-DD', survey는 조사 이름.
#[tauri::command]
fn backup_write(app: tauri::AppHandle, text: String, day: String, survey: String) -> Result<String, String> {
    let dir = base(&app)?.join("자동백업");
    ensure(&dir)?;
    let sv = safe_name(&survey);
    let cur = dir.join(format!("{sv}_최신.json"));
    let tmp = dir.join(format!("{sv}_최신.json.tmp"));
    // 먼저 임시 파일에 쓰고 바꿔 끼워, 쓰는 도중 꺼져도 앞 백업이 남게 한다.
    fs::write(&tmp, text.as_bytes()).map_err(|e| e.to_string())?;
    fs::rename(&tmp, &cur).map_err(|e| e.to_string())?;
    let d: String = day.chars().filter(|c| c.is_ascii_digit() || *c == '-').take(10).collect();
    if !d.is_empty() {
        fs::copy(&cur, dir.join(format!("{sv}_{d}.json"))).map_err(|e| e.to_string())?;
        // 이 조사의 날짜별 사본은 최근 KEEP_DAYS개만 남긴다.
        let pre = format!("{sv}_");
        let mut olds: Vec<PathBuf> = fs::read_dir(&dir)
            .map_err(|e| e.to_string())?
            .filter_map(|e| e.ok().map(|e| e.path()))
            .filter(|p| {
                let n = p.file_name().and_then(|n| n.to_str()).unwrap_or("");
                n.starts_with(&pre)
                    && n.ends_with(".json")
                    && n.len() == pre.len() + 15
                    && n[pre.len()..pre.len() + 10].chars().all(|c| c.is_ascii_digit() || c == '-')
            })
            .collect();
        olds.sort();
        while olds.len() > KEEP_DAYS {
            let _ = fs::remove_file(olds.remove(0));
        }
    }
    Ok(cur.display().to_string())
}

/// 내보내기 파일을 저장한다. b64는 파일 내용(base64).
#[tauri::command]
fn save_file(app: tauri::AppHandle, name: String, b64: String) -> Result<String, String> {
    let dir = base(&app)?.join("내보내기");
    ensure(&dir)?;
    let bytes = base64::engine::general_purpose::STANDARD.decode(b64).map_err(|e| e.to_string())?;
    let p = free_path(&dir, &safe_name(&name));
    fs::write(&p, bytes).map_err(|e| e.to_string())?;
    Ok(p.display().to_string())
}

/// which: "backup" 또는 "export"
#[tauri::command]
fn open_folder(app: tauri::AppHandle, which: String) -> Result<(), String> {
    let dir = base(&app)?.join(if which == "backup" { "자동백업" } else { "내보내기" });
    ensure(&dir)?;
    #[cfg(windows)]
    let prog = "explorer";
    #[cfg(not(windows))]
    let prog = "xdg-open";
    std::process::Command::new(prog).arg(&dir).spawn().map_err(|e| e.to_string())?;
    Ok(())
}

fn main() {
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![desk_info, backup_write, save_file, open_folder])
        .run(tauri::generate_context!())
        .expect("프로그램을 시작하지 못했습니다");
}
