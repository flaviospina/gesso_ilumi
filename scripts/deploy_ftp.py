#!/usr/bin/env python3
"""
Deploy the Gesso Ilumi landing page to HostGator over FTPS.

Uploads a local build directory (default ./build) to the remote target folder,
recreating the folder structure. Credentials are read from environment
variables only — nothing is ever hardcoded.

Environment variables:
  ILUMI_FTP_HOST   FTP host (e.g. ftp.itthrive.com.br or the cPanel server host)  [required]
  ILUMI_FTP_USER   FTP username                                                    [required]
  ILUMI_FTP_PASS   FTP password                                                    [required]
  ILUMI_FTP_DIR    Remote target dir (default: /public_html/ilumi)
  ILUMI_FTP_PORT   FTP port (default: 21)
  ILUMI_FTP_PLAIN  Set to "1" to force plain FTP (no TLS). Not recommended.

Usage:
  python3 scripts/deploy_ftp.py [local_build_dir]

Example:
  export ILUMI_FTP_HOST=ftp.itthrive.com.br
  export ILUMI_FTP_USER=usuario_ftp
  export ILUMI_FTP_PASS=senha_ftp
  export ILUMI_FTP_DIR=/public_html/ilumi
  python3 scripts/deploy_ftp.py ./build
"""
import ftplib
import os
import sys
from pathlib import Path


def env(name, default=None, required=False):
    val = os.environ.get(name, default)
    if required and not val:
        sys.exit(
            f"ERROR: environment variable {name} is not set.\n"
            "Set ILUMI_FTP_HOST, ILUMI_FTP_USER and ILUMI_FTP_PASS before running "
            "(see references/hostgator-deploy.md). Credentials are never hardcoded."
        )
    return val


def connect():
    host = env("ILUMI_FTP_HOST", required=True)
    user = env("ILUMI_FTP_USER", required=True)
    pwd = env("ILUMI_FTP_PASS", required=True)
    port = int(env("ILUMI_FTP_PORT", "21"))
    plain = env("ILUMI_FTP_PLAIN", "") == "1"

    if not plain:
        try:
            ftp = ftplib.FTP_TLS()
            ftp.connect(host, port, timeout=30)
            ftp.login(user, pwd)
            ftp.prot_p()  # secure the data channel
            print(f"Connected (FTPS) to {host}:{port} as {user}")
            return ftp
        except Exception as e:
            print(f"FTPS failed ({e}); falling back to plain FTP...")

    ftp = ftplib.FTP()
    ftp.connect(host, port, timeout=30)
    ftp.login(user, pwd)
    print(f"Connected (FTP) to {host}:{port} as {user}")
    return ftp


def ensure_remote_dir(ftp, remote_dir):
    """Create remote_dir (and parents) if missing, then cwd into it."""
    parts = [p for p in remote_dir.split("/") if p]
    # Absolute path? start from root.
    if remote_dir.startswith("/"):
        ftp.cwd("/")
    for part in parts:
        try:
            ftp.cwd(part)
        except ftplib.error_perm:
            ftp.mkd(part)
            ftp.cwd(part)


def upload_tree(ftp, local_root, remote_root):
    local_root = Path(local_root)
    files = sorted(p for p in local_root.rglob("*") if p.is_file())
    if not files:
        sys.exit(f"ERROR: no files found in {local_root}. Build the site first.")

    ensure_remote_dir(ftp, remote_root)
    ftp.cwd("/")
    count = 0
    for f in files:
        rel = f.relative_to(local_root)
        rel_dir = "/".join(rel.parts[:-1])
        target_dir = remote_root.rstrip("/")
        if rel_dir:
            target_dir = f"{target_dir}/{rel_dir}"
        ensure_remote_dir(ftp, target_dir)
        with open(f, "rb") as fh:
            ftp.storbinary(f"STOR {rel.name}", fh)
        ftp.cwd("/")
        count += 1
        print(f"  ↑ {rel}")
    return count


def main():
    local = sys.argv[1] if len(sys.argv) > 1 else "./build"
    if not Path(local).is_dir():
        sys.exit(f"ERROR: local build dir '{local}' not found. Pass the path to your build/ folder.")
    remote = env("ILUMI_FTP_DIR", "/public_html/ilumi")

    print(f"Deploying '{local}'  →  '{remote}'  on HostGator")
    ftp = connect()
    try:
        n = upload_tree(ftp, local, remote)
    finally:
        try:
            ftp.quit()
        except Exception:
            ftp.close()
    print(f"\nDone. Uploaded {n} file(s).")
    print("Verify: https://itthrive.com.br/ilumi  (check images, WhatsApp button, mobile, HTTPS).")


if __name__ == "__main__":
    main()
