"""package.json is the single source of the version; the Python launcher must match it."""

import json
import sys
import unittest
from pathlib import Path

PYTHON_ROOT = Path(__file__).resolve().parents[1]
PACKAGE_JSON = PYTHON_ROOT.parent / "package.json"
sys.path.insert(0, str(PYTHON_ROOT / "src"))

from agent_context_skill.constants import VERSION  # noqa: E402


class VersionTest(unittest.TestCase):
    def test_python_version_matches_package_json(self):
        npm_version = json.loads(PACKAGE_JSON.read_text(encoding="utf-8"))["version"]
        self.assertEqual(VERSION, npm_version, f"constants.VERSION must equal the version in {PACKAGE_JSON}")


if __name__ == "__main__":
    unittest.main()
