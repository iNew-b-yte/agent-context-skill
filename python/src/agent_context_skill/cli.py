"""`agent-context-skill` console script: runs the same-version npm package with Node.js."""

import subprocess
import sys

from .constants import ERROR_EXIT_CODE, ERROR_PREFIX, INTERRUPTED_EXIT_CODE
from .errors import LauncherError
from .node_runtime import find_node
from .npm_package import entry_script


def main(argv=None):
    args = sys.argv[1:] if argv is None else list(argv)
    try:
        node = find_node()
        script = entry_script()
        # Arguments go to node directly, never through a shell.
        return subprocess.run([node, str(script), *args], check=False).returncode
    except LauncherError as error:
        print(f"{ERROR_PREFIX} {error}", file=sys.stderr)
        return ERROR_EXIT_CODE
    except KeyboardInterrupt:
        return INTERRUPTED_EXIT_CODE
