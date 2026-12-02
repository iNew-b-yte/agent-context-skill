"""Names and values of the pip launcher, kept in one place."""

# npm package name; also the command name.
PACKAGE_NAME = "agent-context-skill"

# Must equal "version" in the repository's package.json (checked by python/tests/test_version.py).
VERSION = "0.2.1"

# Overrides the npm package spec the launcher installs, for example a local .tgz path.
NPM_SPEC_ENV = "AGENT_CONTEXT_SKILL_NPM_SPEC"
DEFAULT_NPM_SPEC = f"{PACKAGE_NAME}@{VERSION}"

NODE_COMMAND = "node"
NPM_COMMAND = "npm"
MIN_NODE_MAJOR = 18
NODE_VERSION_PATTERN = r"^v?(\d+)\."
NPM_INSTALL_ARGS = ("install", "--no-save", "--no-audit", "--no-fund", "--omit=dev")

# The npm package is installed once per spec under <user cache>/agent-context-skill/npm/<key>.
WINDOWS_CACHE_ENV = "LOCALAPPDATA"
XDG_CACHE_ENV = "XDG_CACHE_HOME"
HOME_CACHE_DIR = ".cache"
CACHE_DIR_NAME = PACKAGE_NAME
CACHE_SUBDIR = "npm"
CACHE_KEY_LENGTH = 16
INSTALLED_PACKAGE_JSON = ("node_modules", PACKAGE_NAME, "package.json")
ENTRY_SCRIPT = ("node_modules", PACKAGE_NAME, "bin", f"{PACKAGE_NAME}.js")

ERROR_PREFIX = f"{PACKAGE_NAME}:"
ERROR_EXIT_CODE = 1
INTERRUPTED_EXIT_CODE = 130

MESSAGES = {
    "node_missing": f"Node.js {MIN_NODE_MAJOR} or newer is required on PATH; '{NODE_COMMAND}' was not found.",
    "node_failed": f"Could not run '{NODE_COMMAND} --version': {{error}}",
    "node_too_old": f"Node.js {MIN_NODE_MAJOR} or newer is required on PATH; found {{found}}.",
    "npm_missing": f"npm is required on PATH to install {{spec}}; '{NPM_COMMAND}' was not found.",
    "install_failed": "npm could not install {spec} (exit code {code}).",
    "version_mismatch": "{spec} installed version {found}; this launcher needs version {expected}.",
}
