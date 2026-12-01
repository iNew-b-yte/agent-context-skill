"""Installs the same-version npm package once per spec and locates its entry script."""

import hashlib
import json
import os
import shutil
import subprocess
import sys
from pathlib import Path

from .constants import (
    CACHE_DIR_NAME, CACHE_KEY_LENGTH, CACHE_SUBDIR, DEFAULT_NPM_SPEC, ENTRY_SCRIPT, HOME_CACHE_DIR,
    INSTALLED_PACKAGE_JSON, MESSAGES, NPM_COMMAND, NPM_INSTALL_ARGS, NPM_SPEC_ENV, VERSION,
    WINDOWS_CACHE_ENV, XDG_CACHE_ENV,
)
from .errors import LauncherError


def package_spec():
    """The npm spec to install: the environment override, or <package>@<VERSION>."""
    spec = os.environ.get(NPM_SPEC_ENV) or DEFAULT_NPM_SPEC
    return str(Path(spec).resolve()) if os.path.exists(spec) else spec


def cache_root():
    base = os.environ.get(WINDOWS_CACHE_ENV) if os.name == "nt" else os.environ.get(XDG_CACHE_ENV)
    return Path(base) if base else Path.home() / HOME_CACHE_DIR


def install_directory(spec):
    key = hashlib.sha256(spec.encode("utf-8")).hexdigest()[:CACHE_KEY_LENGTH]
    return cache_root() / CACHE_DIR_NAME / CACHE_SUBDIR / key


def installed_version(directory):
    try:
        return json.loads(directory.joinpath(*INSTALLED_PACKAGE_JSON).read_text(encoding="utf-8")).get("version")
    except (OSError, ValueError):
        return None


def install(spec, directory):
    npm = shutil.which(NPM_COMMAND)
    if not npm:
        raise LauncherError(MESSAGES["npm_missing"].format(spec=spec))
    directory.mkdir(parents=True, exist_ok=True)
    # npm's output goes to stderr so that stdout carries only the graph JSON.
    result = subprocess.run([npm, *NPM_INSTALL_ARGS, "--prefix", str(directory), spec], stdout=sys.stderr, check=False)
    if result.returncode != 0:
        raise LauncherError(MESSAGES["install_failed"].format(spec=spec, code=result.returncode))


def entry_script():
    """Return the installed package's bin script, installing the package first if needed."""
    spec = package_spec()
    directory = install_directory(spec)
    if installed_version(directory) != VERSION:
        install(spec, directory)
    found = installed_version(directory)
    if found != VERSION:
        raise LauncherError(MESSAGES["version_mismatch"].format(spec=spec, found=found, expected=VERSION))
    return directory.joinpath(*ENTRY_SCRIPT)
