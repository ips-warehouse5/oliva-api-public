import { v4 as uuidv4 } from "uuid";
import { findAllClosingProcesses } from "@/repositories/ClosingProcessRepository";
import { bulkCreateActionLogs } from "@/repositories/ActionLogRepository";

export const seedActionLogs = async () => {
  console.log("Seeding action logs");
  const procsResp = await findAllClosingProcesses({ where: {}, limit: 500 });
  const procs = Array.isArray(procsResp) ? procsResp : procsResp?.rows ?? [];
  const toCreate: any[] = [];

  for (const proc of procs) {
    const existing = await (
      await import("@/repositories/ActionLogRepository")
    ).findByProcess(proc.id);
    if (existing?.length) continue;

    toCreate.push({
      id: uuidv4(),
      closing_process_id: proc.id,
      actor_id: proc.buyer_id,
      actor_role: "BUYER",
      action_type: "create_offer",
      payload: { seeded: true, offer_id: proc.offer_id },
      idempotency_key: `seed-create-offer-${proc.id}`,
      created_at: new Date(),
    });
  }

  if (!toCreate.length) {
    console.log("No action logs to create");
    return;
  }

  try {
    await bulkCreateActionLogs(toCreate);
    console.log(`Created ${toCreate.length} action logs`);
  } catch (err) {
    console.error("bulkCreateActionLogs failed", err);
  }
};

if (require.main === module) {
  seedActionLogs().catch((e) => {
    console.error(e);
    process.exit(1);
  });
}
