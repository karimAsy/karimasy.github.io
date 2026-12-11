#!/usr/bin/env python3
"""
build_and_deploy_portfolio.py (v2 — synced to /mnt/storage/00 All My Documentation/github_portofolio)
End-to-end builder, local asset syncer, preview server, and GitHub Pages uploader
for https://karimasy.github.io (GitHub repo: karimAsy/karimasy.github.io).

Usage:
  1. Build / verify site + sync local plots/CV/photo:
       python build_and_deploy_portfolio.py
  2. Build + inspect locally in browser (http://127.0.0.1:8000):
       python build_and_deploy_portfolio.py --preview
  3. Build + commit + push live to GitHub Pages (auto-cleans build_and_deploy_portfolio.py & .zip before git add):
       python build_and_deploy_portfolio.py --deploy -m "Launch karimasy.github.io portfolio"
  4. Optional flags for your CV PDF and headshot:
       python build_and_deploy_portfolio.py --cv /path/to/CV.pdf --photo /path/to/me.jpg --deploy
"""

import argparse
import http.server
import os
import shutil
import socketserver
import subprocess

DEFAULT_SITE_DIR = "/mnt/storage/00 All My Documentation/github_portofolio"
DEFAULT_PAPER_REPO = "/mnt/storage/PINN/Quadcopter - Github/async-pinn-koopman-mpc"
REMOTE_URL = "https://github.com/karimAsy/karimasy.github.io.git"

SYNC_IMAGES = [
    "architecture.png",
    "closed_loop_payload_drop.png",
    "pinn_noise_robustness.png",
    "theoretical_inertia_shift.png",
]


def sync_local_assets(site_dir: str, paper_repo: str, cv_path: str | None, photo_path: str | None) -> None:
    assets_dst = os.path.join(site_dir, "assets")
    os.makedirs(assets_dst, exist_ok=True)
    paper_assets = os.path.join(paper_repo, "assets")

    copied = 0
    for img in SYNC_IMAGES:
        dst_img = os.path.join(assets_dst, img)
        src_img = os.path.join(paper_assets, img)
        if os.path.exists(src_img):
            shutil.copy2(src_img, dst_img)
            copied += 1
            print(f"  [+] Synced figure from paper repo: assets/{img}")
        elif os.path.exists(dst_img):
            copied += 1
            print(f"  [OK] Verified existing figure: assets/{img}")
        else:
            print(f"  [!] Missing optional figure: assets/{img}")

    if cv_path:
        if os.path.exists(cv_path):
            shutil.copy2(cv_path, os.path.join(site_dir, "Resume.pdf"))
            print(f"  [+] Synced CV PDF -> {os.path.join(site_dir, 'Resume.pdf')}")
        else:
            print(f"  [!] CV path not found: {cv_path}")
    elif os.path.exists(os.path.join(site_dir, "Resume.pdf")):
        print("  [OK] Found Resume.pdf in portfolio root.")
    else:
        print("  [!] Reminder: Copy your compiled 2-page CV PDF to:")
        print(f"      {os.path.join(site_dir, 'Resume.pdf')}")

    if photo_path:
        if os.path.exists(photo_path):
            shutil.copy2(photo_path, os.path.join(assets_dst, "profile.jpg"))
            print(f"  [+] Synced headshot -> {os.path.join(assets_dst, 'profile.jpg')}")
        else:
            print(f"  [!] Photo path not found: {photo_path}")
    elif os.path.exists(os.path.join(assets_dst, "profile.jpg")):
        print("  [OK] Found assets/profile.jpg.")
    else:
        print("  [i] No assets/profile.jpg yet (clean KA monogram fallback will render automatically).")

    print(f"[OK] Asset check complete ({copied}/{len(SYNC_IMAGES)} paper figures ready).")


def ensure_gitignore(site_dir: str) -> None:
    gi_path = os.path.join(site_dir, ".gitignore")
    gi_content = (
        ".DS_Store\n"
        "__pycache__/\n"
        "*.py[cod]\n"
        "build_and_deploy_portfolio.py\n"
        "karimasy_github_io_site.zip\n"
    )
    with open(gi_path, "w", encoding="utf-8", newline="\n") as f:
        f.write(gi_content)
    print("[+] Wrote .gitignore (excludes helper builder script & zip archive from GitHub Pages).")


def run_preview(site_dir: str, port: int = 8000) -> None:
    os.chdir(site_dir)
    handler = http.server.SimpleHTTPRequestHandler
    with socketserver.TCPServer(("127.0.0.1", port), handler) as httpd:
        print(f"\n[PREVIEW] Serving locally at: http://127.0.0.1:{port}")
        print("          Press Ctrl+C to stop preview.\n")
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print("\n[OK] Preview server stopped.")


def run_git(cmd: list[str], cwd: str, check: bool = True) -> subprocess.CompletedProcess:
    return subprocess.run(["git", *cmd], cwd=cwd, check=check, text=True)


def deploy_to_github(site_dir: str, commit_msg: str, remote_url: str) -> None:
    ensure_gitignore(site_dir)
    git_dir = os.path.join(site_dir, ".git")
    if not os.path.isdir(git_dir):
        print("[+] Initializing new Git repository on branch `main`...")
        run_git(["init", "-b", "main"], cwd=site_dir)
        run_git(["remote", "add", "origin", remote_url], cwd=site_dir)
    else:
        res = subprocess.run(["git", "remote", "get-url", "origin"], cwd=site_dir, capture_output=True, text=True)
        if res.returncode != 0:
            run_git(["remote", "add", "origin", remote_url], cwd=site_dir)
        else:
            run_git(["remote", "set-url", "origin", remote_url], cwd=site_dir)

    run_git(["add", "-A"], cwd=site_dir)
    status = subprocess.run(["git", "diff", "--cached", "--quiet"], cwd=site_dir)
    if status.returncode == 0:
        print("[OK] Working tree clean — nothing new to commit.")
    else:
        run_git(["commit", "-m", commit_msg], cwd=site_dir)

    print(f"[+] Pushing to {remote_url} (branch: main)...")
    run_git(["push", "-u", "origin", "main"], cwd=site_dir)
    print("\n[SUCCESS] Portfolio pushed! Verify live site in ~60 seconds:")
    print("          https://karimasy.github.io")


def main():
    parser = argparse.ArgumentParser(description="Build, sync, preview, and deploy karimasy.github.io")
    parser.add_argument("--dir", default=DEFAULT_SITE_DIR, help="Local portfolio repo directory")
    parser.add_argument("--paper-repo", default=DEFAULT_PAPER_REPO, help="Local async-pinn-koopman-mpc repo for figure syncing")
    parser.add_argument("--cv", default=None, help="Path to your compiled CV PDF (copied as Resume.pdf)")
    parser.add_argument("--photo", default=None, help="Path to your headshot image (copied as assets/profile.jpg)")
    parser.add_argument("--remote", default=REMOTE_URL, help="GitHub remote URL")
    parser.add_argument("--preview", action="store_true", help="Launch local HTTP preview server after syncing")
    parser.add_argument("--port", type=int, default=8000, help="Preview server port")
    parser.add_argument("--deploy", action="store_true", help="Commit and push directly to GitHub Pages")
    parser.add_argument("-m", "--message", default="Launch academic portfolio (karimasy.github.io)", help="Git commit message")
    args = parser.parse_args()

    ensure_gitignore(args.dir)
    sync_local_assets(args.dir, args.paper_repo, args.cv, args.photo)

    if args.preview:
        run_preview(args.dir, port=args.port)
    if args.deploy:
        deploy_to_github(args.dir, args.message, args.remote)


if __name__ == "__main__":
    main()
