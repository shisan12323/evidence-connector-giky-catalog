import { readFile, stat } from "node:fs/promises";
import { extname } from "node:path";
import { EvidenceType } from "@evidence-dev/db-commons";

const decimal = /^\d+(?:\.\d+)?$/;
const units = new Set(["image", "second"]);
const maxBytes = 16 * 1024 * 1024;
const text = value => typeof value === "string" && value.trim() !== "";
const natural = value => Number.isSafeInteger(value) && value >= 0;
const rate = value => typeof value === "string" && decimal.test(value);
const record = value => value !== null && typeof value === "object" && !Array.isArray(value);

const fields = {
  model_slug: EvidenceType.STRING,
  model_name: EvidenceType.STRING,
  media_kind: EvidenceType.STRING,
  generation_available: EvidenceType.BOOLEAN,
  operation: EvidenceType.STRING,
  resolution: EvidenceType.STRING,
  duration_seconds: EvidenceType.NUMBER,
  revision: EvidenceType.NUMBER,
  unit: EvidenceType.STRING,
  amount_usd: EvidenceType.STRING,
  when_json: EvidenceType.STRING,
  input_image_fee_usd: EvidenceType.STRING,
  free_input_images: EvidenceType.NUMBER,
};

function flatten(catalog) {
  if (catalog?.currency !== "USD" || !Array.isArray(catalog.models)) {
    throw new Error("Expected a Giky API USD catalog snapshot.");
  }
  return catalog.models.flatMap(model => {
    if (!record(model) || !text(model.slug) || !text(model.name) || !text(model.kind) ||
        typeof model.generationAvailable !== "boolean" || !Array.isArray(model.prices)) {
      throw new Error("Catalog includes an invalid model.");
    }
    return model.prices.map(price => {
      if (!record(price) || !natural(price.revision) || !rate(price.amount) || !units.has(price.unit) ||
          !text(price.operation) || !text(price.resolution) || !natural(price.duration) ||
          (price.when !== undefined && !record(price.when))) {
        throw new Error("Catalog includes an invalid published rate.");
      }
      const fee = price.inputImageFee;
      if (fee !== undefined && (!record(fee) || !rate(fee.amount) || !natural(fee.free))) {
        throw new Error("Catalog includes an invalid input-image fee.");
      }
      return {
        model_slug: model.slug, model_name: model.name, media_kind: model.kind,
        generation_available: model.generationAvailable,
        operation: price.operation, resolution: price.resolution,
        duration_seconds: price.duration, revision: price.revision, unit: price.unit,
        amount_usd: price.amount, when_json: JSON.stringify(price.when ?? {}),
        input_image_fee_usd: fee?.amount ?? null, free_input_images: fee?.free ?? null,
      };
    });
  });
}

export const options = {};
export const testConnection = async () => true;
export const getRunner = () => async (_ignored, file) => {
  if (extname(file) !== ".json" || (await stat(file)).size > maxBytes) {
    throw new Error("Use a saved .json catalog no larger than 16 MiB in this source.");
  }
  const rows = flatten(JSON.parse(await readFile(file, "utf-8")));
  const columnTypes = Object.entries(fields).map(([name, evidenceType]) => ({
    name, evidenceType, typeFidelity: "precise",
  }));
  return { rows, columnTypes, expectedRowCount: rows.length };
};
