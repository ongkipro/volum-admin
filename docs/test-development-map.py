"""Run with python3 docs/test-development-map.py. Mutations stay in memory or temp files."""

from pathlib import Path
import runpy
import subprocess
import sys
import tempfile
import unittest
import xml.etree.ElementTree as ET


SCRIPT_PATH = Path(__file__).with_name("development-map.py")
reader = runpy.run_path(str(SCRIPT_PATH))
root = reader["ROOT"]


class MapTest(unittest.TestCase):
    def setUp(self):
        self.map_path = root / "DEVELOPMENT-MAP.xml"
        self.tree = ET.parse(self.map_path)

    def test_classification(self):
        cls = reader["classify_routes"](root)
        self.assertEqual(len(cls["leaves"]), 95)
        self.assertEqual(len(cls["layouts"]), 6)
        self.assertEqual(len(cls["pathless_groups"]), 4)
        self.assertEqual(len(cls["pathless_leaves"]), 15)
        self.assertEqual(cls["generated"], ["src/routeTree.gen.ts"])
        self.assertTrue(set(cls["leaves"]).isdisjoint(cls["layouts"]))
        self.assertTrue(set(cls["leaves"]).isdisjoint(cls["generated"]))
        self.assertTrue(set(cls["layouts"]).isdisjoint(cls["generated"]))

    def test_lookup(self):
        self.assertEqual(reader["check"](root, self.tree), [])
        for term in ("dashboard", "/", "dashboard.latest-payments"):
            lines = list(reader["lookup"](self.tree, term))
            self.assertEqual(
                [s for s in lines if not s.startswith(" ")],
                ["dashboard / [demo]"],
            )
            self.assertTrue(any("shared admin:" in s for s in lines))

        keyword_lines = list(reader["lookup"](self.tree, "ecommerce orders"))
        self.assertTrue(
            any("ecommerce-orders /ecommerce/orders" in s for s in keyword_lines)
        )

        surface_lines = list(reader["lookup"](self.tree, "table-pagination"))
        self.assertTrue(surface_lines[0].startswith("surface table-pagination:"))
        surface_text = "\n".join(surface_lines)
        for consumer in (
            "ecommerce-orders /ecommerce/orders",
            "payment-transactions /dashboards/payment/transactions",
            "real-estate-list /dashboards/real-estate/list",
            "tasks /tasks",
            "users /users",
        ):
            self.assertIn(f"used by {consumer}", surface_text)

        self.assertFalse(list(reader["lookup"](self.tree, "/missing-demo-route")))

    def test_drift(self):
        self.tree.find(".//uses").set("ref", "missing-surface")
        self.tree.find(".//section").set("id", "dashboard")
        self.tree.find(".//surface").set("source", "missing.tsx")
        self.tree.find(".//page").set("state", "invalid-state")
        pages = self.tree.find("pages")
        pages.remove(pages.findall("page")[-1])
        errors = "\n".join(reader["check"](root, self.tree))
        for problem in (
            "duplicate ID",
            "Unknown shared",
            "invalid source",
            "invalid state",
            "Unmapped leaf",
        ):
            self.assertIn(problem, errors)

    def test_cli_check_and_disposable_drift(self):
        ok_proc = subprocess.run(
            [sys.executable, str(SCRIPT_PATH), "--check"],
            capture_output=True,
            text=True,
            check=False,
        )
        self.assertEqual(ok_proc.returncode, 0, ok_proc.stderr)
        self.assertIn("OK: 95 mapped leaf routes", ok_proc.stdout)
        self.assertIn("layouts: 6 (all mapped in <shared>)", ok_proc.stdout)
        self.assertIn("pathless groups: 4 (15 leaf routes:", ok_proc.stdout)
        self.assertIn("generated: 1 (src/routeTree.gen.ts)", ok_proc.stdout)

        with tempfile.TemporaryDirectory() as tmpdir:
            tmp_root = Path(tmpdir)

            copy_a = ET.parse(self.map_path)
            copy_a.find(".//uses").set("ref", "missing-surface")
            path_a = tmp_root / "broken-ref.xml"
            copy_a.write(path_a, encoding="utf-8", xml_declaration=True)
            res_a = subprocess.run(
                [sys.executable, str(SCRIPT_PATH), "--check", "--map", str(path_a)],
                capture_output=True,
                text=True,
                check=False,
            )
            self.assertNotEqual(res_a.returncode, 0)
            self.assertIn("Unknown shared surface", res_a.stderr)

            copy_b = ET.parse(self.map_path)
            pages = copy_b.find("pages")
            pages.remove(pages.findall("page")[-1])
            path_b = tmp_root / "missing-leaf.xml"
            copy_b.write(path_b, encoding="utf-8", xml_declaration=True)
            res_b = subprocess.run(
                [sys.executable, str(SCRIPT_PATH), "--check", "--map", str(path_b)],
                capture_output=True,
                text=True,
                check=False,
            )
            self.assertNotEqual(res_b.returncode, 0)
            self.assertIn("Unmapped leaf", res_b.stderr)

            copy_c = ET.parse(self.map_path)
            copy_c.find(".//section").set("id", "dashboard")
            copy_c.find(".//surface").set("source", "missing.tsx")
            copy_c.find(".//page").set("state", "mock")
            path_c = tmp_root / "bad-fields.xml"
            copy_c.write(path_c, encoding="utf-8", xml_declaration=True)
            res_c = subprocess.run(
                [sys.executable, str(SCRIPT_PATH), "--check", "--map", str(path_c)],
                capture_output=True,
                text=True,
                check=False,
            )
            self.assertNotEqual(res_c.returncode, 0)
            for msg in ("duplicate ID", "invalid source", "invalid state"):
                self.assertIn(msg, res_c.stderr)


if __name__ == "__main__":
    unittest.main()
