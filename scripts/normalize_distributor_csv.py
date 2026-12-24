#!/usr/bin/env python3
"""Offline distributor CSV normalizer for AutoOil AZ.

Strictly for one-off offline data cleaning before importing into Supabase Postgres.
Uses Python 3 standard library only (no runtime backend dependencies).
"""

from __future__ import annotations

import argparse
import csv
import json
import re
import sys
from pathlib import Path
from typing import Any

REQUIRED_COLUMNS = (
    "brand",
    "product_name",
    "sae_viscosity",
    "approvals",
    "bottle_size_l",
    "price_azn",
    "seller_name",
    "in_stock",
    "is_verified",
    "is_promoted",
)


def normalize_sae(value: str) -> str:
    cleaned = re.sub(r"\s+", "", value.strip().upper())
    match = re.fullmatch(r"(\d{1,2}W)-?(\d{2})", cleaned)
    if not match:
        raise ValueError(f"Invalid SAE viscosity format: {value!r}")
    return f"{match.group(1)}-{match.group(2)}"


def normalize_approvals(value: str) -> list[str]:
    parts = re.split(r"[;,/|]+", value)
    seen: list[str] = []
    for part in parts:
        token = re.sub(r"\s+", " ", part.strip().upper())
        if token and token not in seen:
            seen.append(token)
    return seen


def parse_bool(value: str) -> bool:
    normalized = value.strip().lower()
    if normalized in {"true", "1", "yes", "y", "beli", "bəli"}:
        return True
    if normalized in {"false", "0", "no", "n", "xeyr", ""}:
        return False
    raise ValueError(f"Invalid boolean value: {value!r}")


def sql_escape(value: str) -> str:
    return value.replace("'", "''")


def load_and_normalize(csv_path: Path) -> list[dict[str, Any]]:
    rows: list[dict[str, Any]] = []
    with csv_path.open("r", encoding="utf-8-sig", newline="") as handle:
        reader = csv.DictReader(handle)
        if reader.fieldnames is None:
            raise ValueError("CSV file has no header row.")
        missing = [col for col in REQUIRED_COLUMNS if col not in reader.fieldnames]
        if missing:
            raise ValueError(f"Missing required CSV columns: {', '.join(missing)}")

        for index, raw in enumerate(reader, start=2):
            bottle_size_l = float(raw["bottle_size_l"].strip().replace(",", "."))
            price_azn = round(float(raw["price_azn"].strip().replace(",", ".")), 2)
            if bottle_size_l <= 0:
                raise ValueError(f"Row {index}: bottle_size_l must be > 0.")
            if price_azn < 0:
                raise ValueError(f"Row {index}: price_azn must be >= 0.")

            rows.append(
                {
                    "brand": raw["brand"].strip(),
                    "product_name": raw["product_name"].strip(),
                    "sae_viscosity": normalize_sae(raw["sae_viscosity"]),
                    "approvals": normalize_approvals(raw["approvals"]),
                    "bottle_size_l": bottle_size_l,
                    "price_azn": price_azn,
                    "seller_name": raw["seller_name"].strip(),
                    "in_stock": parse_bool(raw["in_stock"]),
                    "is_verified": parse_bool(raw["is_verified"]),
                    "is_promoted": parse_bool(raw["is_promoted"]),
                }
            )
    return rows


def to_sql(rows: list[dict[str, Any]]) -> str:
    if not rows:
        return "-- No rows to insert."
    values_sql: list[str] = []
    for r in rows:
        approvals_arr = ", ".join(f"'{sql_escape(a)}'" for a in r["approvals"])
        values_sql.append(
            "  ("
            f"'{sql_escape(r['brand'])}', "
            f"'{sql_escape(r['product_name'])}', "
            f"'{sql_escape(r['sae_viscosity'])}', "
            f"array[{approvals_arr}]::text[], "
            f"{r['bottle_size_l']:.2f}, "
            f"{r['price_azn']:.2f}, "
            f"'{sql_escape(r['seller_name'])}', "
            f"{'true' if r['in_stock'] else 'false'}, "
            f"{'true' if r['is_verified'] else 'false'}, "
            f"{'true' if r['is_promoted'] else 'false'}"
            ")"
        )
    return (
        "insert into public.oils (\n"
        "  brand, product_name, sae_viscosity, approvals, bottle_size_l,\n"
        "  price_azn, seller_name, in_stock, is_verified, is_promoted\n"
        ") values\n"
        + ",\n".join(values_sql)
        + ";\n"
    )


def main() -> int:
    parser = argparse.ArgumentParser(description="Normalize distributor oil CSV data.")
    parser.add_argument("csv_file", type=Path, help="Path to input CSV file")
    parser.add_argument(
        "--format",
        choices=("json", "sql"),
        default="json",
        help="Output format (default: json)",
    )
    parser.add_argument(
        "--output",
        type=Path,
        default=None,
        help="Optional output file path (defaults to stdout)",
    )
    args = parser.parse_args()

    try:
        rows = load_and_normalize(args.csv_file)
    except Exception as exc:
        print(f"Error: {exc}", file=sys.stderr)
        return 1

    rendered = (
        json.dumps(rows, ensure_ascii=False, indent=2) + "\n"
        if args.format == "json"
        else to_sql(rows)
    )

    if args.output is not None:
        args.output.write_text(rendered, encoding="utf-8")
    else:
        sys.stdout.buffer.write(rendered.encode("utf-8"))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
