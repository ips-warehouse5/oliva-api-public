import { v4 as uuidv4 } from "uuid";
import {
  findOneComparisonFeeBreakdown,
  createComparisonFeeBreakdown,
  bulkCreateComparisonFeeBreakdowns,
  updateComparisonFeeBreakdown,
} from "@/repositories/ComparisonFeeBreakdownsRepository";
import { findAllProductComparisonItems } from "@/repositories/ProductComparisonItemsRepository";
import { findAllProductFeeKind } from "@/repositories/ProductFeeKindRepository";

type FeeKind = {
  code: string;
  rate?: number | null;
  is_percentage?: boolean | null;
  default_amount?: number | null;
};

type ComparisonItem = {
  id: string;
  list_price?: number | null;
};

export const seedComparisonFeeBreakdowns = async (opts?: {
  fallbackAmount?: number;
}) => {
  const fallbackAmount = opts?.fallbackAmount ?? 0;
  console.log("\x1b[36m🧾 Seeding comparison fee breakdowns...\x1b[0m");

  const itemsResp = await findAllProductComparisonItems({
    where: { deleted_at: null },
  });
  const feeKindsResp = await findAllProductFeeKind({
    where: { deleted_at: null },
  });

  const items: ComparisonItem[] = Array.isArray(itemsResp)
    ? itemsResp
    : itemsResp?.rows ?? [];
  const feeKinds: FeeKind[] = Array.isArray(feeKindsResp)
    ? feeKindsResp
    : feeKindsResp?.rows ?? [];

  if (!items.length) {
    console.log("\x1b[33m→ No product comparison items found, skipping\x1b[0m");
    return;
  }
  if (!feeKinds.length) {
    console.log("\x1b[33m→ No product fee kinds found, skipping\x1b[0m");
    return;
  }

  const toCreate: any[] = [];
  let created = 0;
  let updated = 0;
  let skipped = 0;
  const CHUNK = 500;

  for (const item of items) {
    for (const fk of feeKinds) {
      const listPrice =
        typeof item.list_price === "number" ? item.list_price : null;
      let amount = fallbackAmount;

      if (fk.is_percentage && fk.rate != null) {
        amount =
          listPrice != null
            ? Number((listPrice * (Number(fk.rate) / 100)).toFixed(2))
            : fk.default_amount != null
            ? Number(Number(fk.default_amount).toFixed(2))
            : fallbackAmount;
      } else if (fk.default_amount != null) {
        amount = Number(Number(fk.default_amount).toFixed(2));
      }

      const existing = await findOneComparisonFeeBreakdown({
        where: { comparison_item_id: item.id, fee_code: fk.code },
      });

      if (!existing) {
        toCreate.push({
          id: uuidv4(),
          comparison_item_id: item.id,
          fee_code: fk.code,
          amount_value: amount,
          created_at: new Date(),
          updated_at: new Date(),
        });
        created++;
      } else {
        const currentAmount = Number(existing.amount_value ?? 0);
        if (currentAmount !== amount) {
          try {
            await updateComparisonFeeBreakdown(
              { amount_value: amount, updated_at: new Date() },
              { where: { id: existing.id } }
            );
            updated++;
          } catch (err) {
            console.warn(
              "→ Failed to update breakdown for item",
              item.id,
              "fee",
              fk.code,
              err
            );
          }
        } else {
          skipped++;
        }
      }
    }
  }

  for (let i = 0; i < toCreate.length; i += CHUNK) {
    const chunk = toCreate.slice(i, i + CHUNK);
    try {
      await bulkCreateComparisonFeeBreakdowns(chunk);
    } catch (err) {
      console.error(
        "✗ bulkCreate failed for chunk, falling back to single creates",
        err
      );
      for (const p of chunk) {
        try {
          await createComparisonFeeBreakdown(p);
        } catch (innerErr) {
          console.error("✗ create failed for payload", p, innerErr);
        }
      }
    }
  }

  console.log(
    `\x1b[36m→ Done. created=${created} updated=${updated} skipped=${skipped} items=${items.length} feeKinds=${feeKinds.length}\x1b[0m`
  );
};
