import json
from pathlib import Path
import duckdb

files = sorted(path for path in Path(".evidence").rglob("*.parquet") if "rates" in path.parts or "rates" in path.name)
assert files, "Evidence did not produce a rates parquet"
rows = duckdb.read_parquet([str(path) for path in files]).project(
    "model_slug, unit, amount_usd, when_json, input_image_fee_usd, free_input_images, generation_available"
).order("model_slug, amount_usd").fetchall()
assert rows == [
    ("fixture-motion", "second", "0.021200", json.dumps({"generate_audio": False}, separators=(",", ":")), None, None, True),
    ("fixture-motion", "second", "0.034600", json.dumps({"generate_audio": True}, separators=(",", ":")), None, None, True),
    ("fixture-still", "image", "0.013500", json.dumps({"quality": "draft"}, separators=(",", ":")), "0.001800", 1, False),
], rows
print("Evidence 40.1.8 loaded the native Giky connector and materialized three rate rows.")
