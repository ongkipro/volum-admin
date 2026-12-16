"""Read or check the existing Volum XML dictionary without running the app."""

import argparse
from pathlib import Path
import sys
import xml.etree.ElementTree as ET


ROOT = Path(__file__).resolve().parents[1]
ALLOWED_STATES = {"demo", "local", "provider", "placeholder", "disabled", "missing"}


def classify_routes(root: Path) -> dict[str, list[str]]:
    """Classify route leaves, layout wrappers, pathless groups, and generated files."""
    routes_dir = root / "src/routes"
    leaves: list[str] = []
    layouts: list[str] = []
    pathless_groups: list[str] = []
    pathless_leaves: list[str] = []
    generated: list[str] = []

    if routes_dir.is_dir():
        for path in sorted(routes_dir.rglob("*.tsx")):
            rel = path.relative_to(root).as_posix()
            if path.name in {"route.tsx", "__root.tsx"}:
                layouts.append(rel)
            else:
                leaves.append(rel)
                if any(
                    part.startswith("(") and part.endswith(")")
                    for part in path.relative_to(routes_dir).parts[:-1]
                ):
                    pathless_leaves.append(rel)

        for path in sorted(routes_dir.rglob("*")):
            if path.is_dir() and path.name.startswith("(") and path.name.endswith(")"):
                pathless_groups.append(path.relative_to(root).as_posix())

    src_dir = root / "src"
    if src_dir.is_dir():
        for path in sorted(src_dir.rglob("*")):
            if path.is_file() and (
                path.name.endswith(".gen.ts") or path.name.endswith(".gen.tsx")
            ):
                generated.append(path.relative_to(root).as_posix())

    return {
        "leaves": leaves,
        "layouts": layouts,
        "pathless_groups": pathless_groups,
        "pathless_leaves": pathless_leaves,
        "generated": generated,
    }


def check(root: Path, tree: ET.ElementTree) -> list[str]:
    """Validate XML dictionary IDs, references, state vocabulary, layouts, and leaves."""
    errors: list[str] = []
    surfaces: set[str] = set()
    mapped_surface_files: set[str] = set()
    for surface in tree.iter("surface"):
        sid = surface.get("id")
        if sid:
            surfaces.add(sid)
        for attr in ("source", "route"):
            value = surface.get(attr)
            if value:
                mapped_surface_files.add(value)

    ids: set[str] = set()
    routes: set[str] = set()
    urls: set[str] = set()
    for item in tree.iter():
        label = item.get("id") or item.get("source") or item.tag
        if item.tag in ("page", "section", "surface"):
            item_id = item.get("id")
            if not item_id or item_id in ids:
                errors.append(f"Missing or duplicate ID: {label}")
            else:
                ids.add(item_id)
        if item.tag in ("page", "section", "surface", "data") and not item.get("source"):
            errors.append(f"{label}: missing source")
        if item.tag in ("page", "data", "gap"):
            state = item.get("state")
            if state not in ALLOWED_STATES:
                errors.append(f"{label}: invalid state: {state}")
        for attr in ("source", "route"):
            value = item.get(attr)
            if value and (
                not (root / value).resolve().is_relative_to(root)
                or not (root / value).is_file()
            ):
                errors.append(f"{label}: invalid {attr}: {value}")
        if item.tag == "uses" and item.get("ref") not in surfaces:
            errors.append(f"Unknown shared surface: {item.get('ref')}")
        if item.tag == "page":
            for attr, seen in (("url", urls), ("route", routes)):
                value = item.get(attr)
                if not value or value in seen:
                    errors.append(f"{label}: missing or duplicate {attr}: {value}")
                else:
                    seen.add(value)
            if item.get("layout") not in surfaces | {"standalone"}:
                errors.append(f"{label}: invalid layout")

    classification = classify_routes(root)
    layouts = set(classification["layouts"])
    for path in sorted(layouts - mapped_surface_files):
        errors.append(f"Unmapped layout: {path}")

    leaves = set(classification["leaves"])
    if not leaves:
        errors.append("No leaf routes found")
    for path in sorted(leaves - routes):
        errors.append(f"Unmapped leaf: {path}")
    for path in sorted(routes - leaves):
        errors.append(f"Not a leaf: {path}")
    return errors


def lookup(tree: ET.ElementTree, query: str):
    """Yield formatted entries for a page, section, shared surface, URL, or keywords."""
    surfaces = {e.get("id"): e for e in tree.iter("surface") if e.get("id")}
    if query in surfaces:
        surface_el = surfaces[query]
        yield f"surface {query}: {surface_el.get('source')}"
        desc = " ".join("".join(surface_el.itertext()).split())
        if desc:
            yield f"  {desc}"
        matched = False
        for page in tree.iter("page"):
            refs = {page.get("layout"), *(e.get("ref") for e in page.iter("uses"))}
            if query in refs:
                matched = True
                yield (
                    f"  used by {page.get('id')} {page.get('url')} "
                    f"[{page.get('state')}] -> {page.get('source')}"
                )
        if not matched:
            yield "  (no direct page references)"
        return

    surface_sources = {sid: el.get("source") for sid, el in surfaces.items()}
    exact = query.startswith("/") or any(
        e.get("id") == query for e in tree.iter() if e.tag in ("page", "section")
    )
    for page in tree.iter("page"):
        refs = [page.get("layout"), *(e.get("ref") for e in page.iter("uses"))]
        sections = list(page.iter("section"))
        keys = [page.get("id"), page.get("url"), *(s.get("id") for s in sections)]
        text = " ".join([*(k for k in keys if k), *(r for r in refs if r), *page.itertext()]).lower()
        if exact and query not in keys:
            continue
        if not exact and not all(word in text for word in query.lower().split()):
            continue
        yield f"{page.get('id')} {page.get('url')} [{page.get('state')}]"
        yield f"  {page.get('route')} -> {page.get('source')}"
        for section in sections:
            yield f"  {section.get('id')}: {section.get('source')}"
        for ref in dict.fromkeys(refs):
            if ref in surface_sources:
                yield f"  shared {ref}: {surface_sources[ref]}"


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    mode = parser.add_mutually_exclusive_group(required=True)
    mode.add_argument("--check", action="store_true")
    mode.add_argument("--find", metavar="ID_OR_URL_OR_WORDS")
    parser.add_argument(
        "--map",
        type=Path,
        default=ROOT / "DEVELOPMENT-MAP.xml",
        help="Path to DEVELOPMENT-MAP.xml (defaults to repository root copy)",
    )
    parser.add_argument(
        "--root",
        type=Path,
        default=ROOT,
        help="Repository root directory to check paths against",
    )
    args = parser.parse_args()
    target_root = args.root.resolve()
    target_map = args.map.resolve()
    try:
        tree = ET.parse(target_map)
        errors = check(target_root, tree)
    except (OSError, ET.ParseError) as exc:
        parser.error(str(exc))
    if errors:
        print("\n".join(errors), file=sys.stderr)
        return 1
    if args.check:
        cls = classify_routes(target_root)
        groups = ", ".join(cls["pathless_groups"])
        gen_files = ", ".join(cls["generated"])
        print(f"OK: {len(tree.findall('.//page'))} mapped leaf routes")
        print(f"  layouts: {len(cls['layouts'])} (all mapped in <shared>)")
        group_suffix = f": {groups}" if groups else ""
        print(
            f"  pathless groups: {len(cls['pathless_groups'])} "
            f"({len(cls['pathless_leaves'])} leaf routes{group_suffix})"
        )
        gen_suffix = f" ({gen_files})" if gen_files else ""
        print(f"  generated: {len(cls['generated'])}{gen_suffix}")
        return 0
    query = args.find.strip()
    if not query:
        parser.error("Enter an ID, URL pattern or keywords")
    lines = list(lookup(tree, query))
    if not lines:
        print(
            "No match; check source before assuming the feature is absent.",
            file=sys.stderr,
        )
        return 1
    print("\n".join(lines))
    return 0


if __name__ == "__main__":
    sys.exit(main())
