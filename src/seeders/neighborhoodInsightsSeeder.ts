// src/seeders/seedNeighborhoodInsights.ts
import { v4 as uuidv4 } from "uuid";
import {
  findAllNeighborhood,
  findOneNeighborhoodInsights,
  createNeighborhoodInsights,
  bulkCreateNeighborhoodInsights,
} from "@/repositories/NeighborhoodRepository";

type SeedOpts = {
  maxNeighborhoods?: number; // 0 = all
  dryRun?: boolean;
  defaults?: Partial<any>;
  includeDeepDive?: boolean;
  // If provided, these explicit ids take precedence and seeder won't call repository to list ids
  neighborhoodIds?: string[];
  // When repository returns no rows and neighborhoodIds not provided, seeder will generate `generateCount` ids
  generateCount?: number;
};

const DEFAULTS: Required<
  Pick<
    SeedOpts,
    | "maxNeighborhoods"
    | "dryRun"
    | "defaults"
    | "includeDeepDive"
    | "generateCount"
  >
> = {
  maxNeighborhoods: 0,
  dryRun: true,
  defaults: {},
  includeDeepDive: true,
  generateCount: 10,
};

const randDecimal = (min: number, max: number, decimals = 2) =>
  Number((Math.random() * (max - min) + min).toFixed(decimals));

const sampleComps = (neighborhoodId: string) =>
  Array.from({ length: 3 }).map((_, i) => ({
    id: uuidv4(),
    price: randDecimal(50_000, 2_000_000, 2),
    size_sqm: randDecimal(20, 400, 2),
    date_sold: new Date(
      Date.now() - Math.floor(Math.random() * 1000 * 60 * 60 * 24 * 365)
    ).toISOString(),
    link: `https://example.com/comps/${neighborhoodId}/${i + 1}`,
  }));

const sampleDeepDive = (neighborhoodId: string) => ({
  demand_trend: Math.random() < 0.5 ? "rising" : "stable",
  supply_trend: Math.random() < 0.4 ? "constrained" : "balanced",
  key_notes: [
    `Synthetic insight for ${neighborhoodId}`,
    `Population growth ${(Math.random() * 3).toFixed(2)}%`,
  ],
});

export const seedNeighborhoodInsights = async (opts?: SeedOpts) => {
  const cfg = { ...(DEFAULTS as any), ...(opts || {}) } as Required<
    SeedOpts & typeof DEFAULTS
  >;

  console.log(
    `→ Seeding NeighborhoodInsights maxNeighborhoods=${cfg.maxNeighborhoods} dryRun=${cfg.dryRun}`
  );

  // 1) Determine candidate neighborhood ids
  let candidateIds: string[] = [];

  if (Array.isArray(cfg.neighborhoodIds) && cfg.neighborhoodIds.length) {
    candidateIds = cfg.neighborhoodIds.slice(
      0,
      cfg.maxNeighborhoods && cfg.maxNeighborhoods > 0
        ? cfg.maxNeighborhoods
        : undefined
    );
    console.log(
      `→ Using explicit neighborhoodIds (${candidateIds.length}) provided via opts`
    );
  } else {
    // call repository to fetch rows (may return existing NeighborhoodInsights rows or derived ids)
    try {
      const findOpts: any = { where: { deleted_at: null } };
      if (cfg.maxNeighborhoods && cfg.maxNeighborhoods > 0)
        findOpts.limit = cfg.maxNeighborhoods;

      const neighborhoods = await findAllNeighborhood(findOpts);
      const rows = Array.isArray(neighborhoods)
        ? neighborhoods
        : neighborhoods?.rows ?? [];

      if (rows.length) {
        candidateIds = rows
          .map(
            (r: any) =>
              r.id ??
              r.neighborhood_id ??
              (typeof r === "string" ? r : undefined)
          )
          .filter(Boolean);
        console.log(
          `→ Repository returned ${candidateIds.length} candidate ids`
        );
      } else {
        console.log("→ Repository returned no rows");
      }
    } catch (err) {
      console.error(
        "→ findAllNeighborhood threw; falling back to generated ids",
        err
      );
    }
  }

  // 2) If still no candidate ids, generate synthetic ids
  if (!candidateIds.length) {
    const n =
      cfg.maxNeighborhoods && cfg.maxNeighborhoods > 0
        ? cfg.maxNeighborhoods
        : cfg.generateCount;
    candidateIds = Array.from({ length: n }).map(() => uuidv4());
    console.log(
      `→ Generated ${candidateIds.length} synthetic neighborhood ids as fallback`
    );
  }

  // 3) Build payloads (idempotent check before insert)
  const now = new Date();
  const payloads: any[] = [];

  for (const id of candidateIds) {
    // idempotent check: skip if insights already exist
    try {
      const existing = await findOneNeighborhoodInsights({
        where: { neighborhood_id: id },
      });
      if (existing) {
        continue;
      }
    } catch (e) {
      // ignore lookup error and prepare payload
    }

    const rec = {
      id: uuidv4(),
      neighborhood_id: id,
      avg_price_sqm: randDecimal(1000, 5000, 2),
      avg_rent: randDecimal(5000, 20000, 2),
      avg_vacancy_days: Math.floor(Math.random() * 120),
      comps_json: sampleComps(id),
      deep_dive_json: cfg.includeDeepDive ? sampleDeepDive(id) : null,
      created_at: now,
      updated_at: now,
      ...cfg.defaults,
    };

    payloads.push(rec);
  }

  console.log(
    `→ Prepared ${payloads.length} payloads (sample 3):`,
    payloads.slice(0, 3)
  );

  if (cfg.dryRun) {
    console.log("→ Dry run; no DB writes performed.");
    return { prepared: payloads.length, sample: payloads.slice(0, 3) };
  }

  if (!payloads.length) {
    console.log("→ Nothing to insert.");
    return { inserted: 0, skipped: candidateIds.length, errors: 0 };
  }

  // 4) Insert in chunks with bulkCreate fallback
  const CHUNK = 250;
  let inserted = 0;
  let errors = 0;
  let skipped = candidateIds.length - payloads.length;
  const insertedIds: string[] = [];

  for (let i = 0; i < payloads.length; i += CHUNK) {
    const chunk = payloads.slice(i, i + CHUNK);
    try {
      const created = await bulkCreateNeighborhoodInsights(chunk);
      const count = Array.isArray(created) ? created.length : chunk.length;
      inserted += count;
      if (Array.isArray(created)) {
        for (const c of created) insertedIds.push(c.neighborhood_id ?? c.id);
      } else {
        for (const p of chunk) insertedIds.push(p.neighborhood_id ?? p.id);
      }
      console.log(`  ✓ Inserted chunk ${i / CHUNK + 1}: ${chunk.length}`);
    } catch (err) {
      console.error(
        "✗ bulkCreate failed for chunk, falling back to per-item creates",
        err
      );
      for (const p of chunk) {
        try {
          const created = await createNeighborhoodInsights(p);
          inserted++;
          insertedIds.push(created.neighborhood_id ?? created.id);
        } catch (innerErr) {
          errors++;
          console.error(
            "✗ create failed for neighborhood",
            p.neighborhood_id,
            innerErr
          );
        }
      }
    }
  }

  console.log(
    `→ Done. inserted=${inserted} skipped=${skipped} errors=${errors}`
  );
  if (insertedIds.length)
    console.log(
      "→ Inserted neighborhood_ids (sample 10):",
      insertedIds.slice(0, 10)
    );

  return { inserted, skipped, errors, insertedIds };
};
