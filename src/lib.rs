//! Zed extension for the Apica language: starts `apic lsp`, the language
//! server shipped with apica-compiler.
//!
//! `apic` is looked up, in order:
//! 1. `lsp.apica.binary.path` in the Zed settings (`~` is expanded, relative
//!    paths are resolved against the worktree root);
//! 2. `apic` in the worktree's `PATH`;
//! 3. a copy previously downloaded by this extension, refreshed from the
//!    latest apica-compiler GitHub release when one is published.

use std::fs;

use zed_extension_api::{
    self as zed, settings::LspSettings, Architecture, DownloadedFileType,
    GithubReleaseOptions, LanguageServerId, LanguageServerInstallationStatus, Os, Result,
    Worktree,
};

const SERVER_NAME: &str = "apic";
const DEFAULT_ARGS: &[&str] = &["lsp"];
const GITHUB_REPO: &str = "LucaStarz/apica-compiler";
/// Prefix of the folders holding downloaded binaries, inside the extension's
/// work directory: `apic-v0.4.0/apic`.
const DOWNLOAD_DIR_PREFIX: &str = "apic-";

struct ApicaExtension {
    /// Binary downloaded by this extension during this session.
    cached_binary: Option<String>,
}

impl ApicaExtension {
    fn server_path(&mut self, id: &LanguageServerId, worktree: &Worktree) -> Result<String> {
        let binary = LspSettings::for_worktree(id.as_ref(), worktree)
            .ok()
            .and_then(|settings| settings.binary);
        if let Some(path) = binary.and_then(|binary| binary.path) {
            let path = path.trim();
            if !path.is_empty() {
                return Ok(expand_path(path, worktree));
            }
        }

        if let Some(path) = worktree.which(SERVER_NAME) {
            return Ok(path);
        }

        if let Some(path) = &self.cached_binary {
            if is_file(path) {
                return Ok(path.clone());
            }
        }

        let path = self.download_server(id)?;
        self.cached_binary = Some(path.clone());
        Ok(path)
    }

    fn download_server(&self, id: &LanguageServerId) -> Result<String> {
        zed::set_language_server_installation_status(
            id,
            &LanguageServerInstallationStatus::CheckingForUpdate,
        );

        let release = match zed::latest_github_release(
            GITHUB_REPO,
            GithubReleaseOptions {
                require_assets: true,
                pre_release: false,
            },
        ) {
            Ok(release) => release,
            // Offline or rate-limited: fall back to the last downloaded copy.
            Err(err) => {
                if let Some(path) = latest_downloaded_binary() {
                    zed::set_language_server_installation_status(
                        id,
                        &LanguageServerInstallationStatus::None,
                    );
                    return Ok(path);
                }
                return Err(self.fail(id, format!("cannot reach the apica-compiler releases: {err}")));
            }
        };

        let asset_name = asset_name()?;
        let asset = release
            .assets
            .iter()
            .find(|asset| asset.name == asset_name)
            .ok_or_else(|| {
                self.fail(
                    id,
                    format!("release {} has no `{asset_name}` binary", release.version),
                )
            })?;

        let version_dir = format!("{DOWNLOAD_DIR_PREFIX}{}", release.version);
        let binary_path = format!("{version_dir}/{}", binary_name());

        if !is_file(&binary_path) {
            zed::set_language_server_installation_status(
                id,
                &LanguageServerInstallationStatus::Downloading,
            );
            fs::create_dir_all(&version_dir)
                .map_err(|err| self.fail(id, format!("cannot create `{version_dir}`: {err}")))?;
            zed::download_file(
                &asset.download_url,
                &binary_path,
                DownloadedFileType::Uncompressed,
            )
            .map_err(|err| self.fail(id, format!("cannot download `{asset_name}`: {err}")))?;
            zed::make_file_executable(&binary_path)?;
            remove_other_versions(&version_dir);
        }

        zed::set_language_server_installation_status(id, &LanguageServerInstallationStatus::None);
        Ok(binary_path)
    }

    fn fail(&self, id: &LanguageServerId, message: String) -> String {
        let message = format!(
            "Apica: {message}. Install apic from https://github.com/{GITHUB_REPO}/releases/latest \
             and put it in your PATH, or set `lsp.apica.binary.path` in your Zed settings."
        );
        zed::set_language_server_installation_status(
            id,
            &LanguageServerInstallationStatus::Failed(message.clone()),
        );
        message
    }
}

impl zed::Extension for ApicaExtension {
    fn new() -> Self {
        Self {
            cached_binary: None,
        }
    }

    fn language_server_command(
        &mut self,
        language_server_id: &LanguageServerId,
        worktree: &Worktree,
    ) -> Result<zed::Command> {
        let command = self.server_path(language_server_id, worktree)?;

        let args = LspSettings::for_worktree(language_server_id.as_ref(), worktree)
            .ok()
            .and_then(|settings| settings.binary)
            .and_then(|binary| binary.arguments)
            .unwrap_or_else(|| DEFAULT_ARGS.iter().map(|arg| arg.to_string()).collect());

        Ok(zed::Command {
            command,
            args,
            env: worktree.shell_env(),
        })
    }
}

/// Name of the release asset for this platform, as published by the
/// apica-compiler release workflow (`apic-linux-x64`, `apic-macos-arm64`…).
fn asset_name() -> Result<String> {
    let (os, arch) = zed::current_platform();
    let os = match os {
        Os::Linux => "linux",
        Os::Mac => "macos",
        Os::Windows => "windows",
    };
    let arch = match arch {
        Architecture::X8664 => "x64",
        Architecture::Aarch64 => "arm64",
        Architecture::X86 => return Err("Apica: 32-bit x86 has no prebuilt apic binary".into()),
    };
    let ext = if os == "windows" { ".exe" } else { "" };
    Ok(format!("{SERVER_NAME}-{os}-{arch}{ext}"))
}

fn binary_name() -> &'static str {
    match zed::current_platform().0 {
        Os::Windows => "apic.exe",
        _ => SERVER_NAME,
    }
}

/// Expands a leading `~` with the worktree's `HOME`, and resolves relative
/// paths against the worktree root.
fn expand_path(path: &str, worktree: &Worktree) -> String {
    if path == "~" || path.starts_with("~/") || path.starts_with("~\\") {
        let home = worktree
            .shell_env()
            .into_iter()
            .find(|(key, _)| key == "HOME" || key == "USERPROFILE")
            .map(|(_, value)| value);
        if let Some(home) = home {
            return format!("{home}{}", &path[1..]);
        }
        return path.to_string();
    }

    let is_absolute = path.starts_with('/')
        || path.starts_with('\\')
        || path.as_bytes().get(1) == Some(&b':');
    if is_absolute {
        path.to_string()
    } else {
        let root = worktree.root_path();
        format!("{}/{}", root.trim_end_matches(['/', '\\']), path)
    }
}

fn is_file(path: &str) -> bool {
    fs::metadata(path).is_ok_and(|meta| meta.is_file())
}

/// The most recently downloaded binary, if any.
fn latest_downloaded_binary() -> Option<String> {
    let entries = fs::read_dir(".").ok()?;
    entries
        .flatten()
        .filter_map(|entry| {
            let name = entry.file_name().to_str()?.to_string();
            let modified = entry.metadata().ok()?.modified().ok();
            name.starts_with(DOWNLOAD_DIR_PREFIX)
                .then(|| (modified, format!("{name}/{}", binary_name())))
        })
        .filter(|(_, path)| is_file(path))
        .max_by_key(|(modified, _)| *modified)
        .map(|(_, path)| path)
}

fn remove_other_versions(keep: &str) {
    let Ok(entries) = fs::read_dir(".") else {
        return;
    };
    for entry in entries.flatten() {
        if let Some(name) = entry.file_name().to_str() {
            if name.starts_with(DOWNLOAD_DIR_PREFIX) && name != keep {
                let _ = fs::remove_dir_all(entry.path());
            }
        }
    }
}

zed::register_extension!(ApicaExtension);
