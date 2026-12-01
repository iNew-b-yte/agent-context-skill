"""Finds a Node.js executable that is new enough to run the npm package."""

import re
import shutil
import subprocess

from .constants import MESSAGES, MIN_NODE_MAJOR, NODE_COMMAND, NODE_VERSION_PATTERN
from .errors import LauncherError


def find_node():
    """Return the path of `node` on PATH, or raise LauncherError if it is missing or too old."""
    executable = shutil.which(NODE_COMMAND)
    if not executable:
        raise LauncherError(MESSAGES["node_missing"])
    try:
        found = subprocess.run([executable, "--version"], capture_output=True, text=True, check=True).stdout.strip()
    except (OSError, subprocess.CalledProcessError) as error:
        raise LauncherError(MESSAGES["node_failed"].format(error=error)) from error
    match = re.match(NODE_VERSION_PATTERN, found)
    if not match or int(match.group(1)) < MIN_NODE_MAJOR:
        raise LauncherError(MESSAGES["node_too_old"].format(found=found or "no version"))
    return executable
