import { v4 as uuidv4 } from "uuid";
import { findAllClosingProcesses } from "@/repositories/ClosingProcessRepository";
import {
  findAllDepositsForProcess,
  bulkCreateDeposits,
} from "@/repositories/DepositRepository";

export const seedDeposits = async () => {
  console.log("Seeding deposits");
  const procsResp = await findAllClosingProcesses({
    where: { current_phase: "OFFER" },
    limit: 500,
  });
  const procs = Array.isArray(procsResp) ? procsResp : procsResp?.rows ?? [];
  const toCreate: any[] = [];

  for (const proc of procs) {
    const existing = await findAllDepositsForProcess(proc.id);
    if (existing?.length) continue;

    const baseAmount =
      Math.round(
        (proc.metadata?.suggested_deposit_amount ||
          Math.random() * 50000 + 5000) * 100
      ) / 100;
    toCreate.push({
      id: uuidv4(),
      closing_process_id: proc.id,
      amount: baseAmount,
      currency: "INR",
      status: "AWAITING_PAYMENT",
      payment_reference: null,
      provider_meta: { seeded: true },
      due_at: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
      created_at: new Date(),
      updated_at: new Date(),
    });
  }

  if (!toCreate.length) {
    console.log("No deposits to create");
    return;
  }

  try {
    await bulkCreateDeposits(toCreate);
    console.log(`Created ${toCreate.length} deposits`);
  } catch (err) {
    console.error("bulkCreateDeposits failed", err);
  }
};

if (require.main === module) {
  seedDeposits().catch((e) => {
    console.error(e);
    process.exit(1);
  });
}
