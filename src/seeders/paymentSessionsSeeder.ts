import { v4 as uuidv4 } from "uuid";
import {
  findPaymentSessionsByDeposit,
  bulkCreatePaymentSessions,
} from "@/repositories/PaymentSessionRepository";

export const seedPaymentSessions = async () => {
  console.log("Seeding payment sessions");
  const depositsResp = await (
    await import("@/repositories/DepositRepository")
  ).findAllDeposits({ where: {}, limit: 500 });
  const deposits = Array.isArray(depositsResp)
    ? depositsResp
    : depositsResp?.rows ?? [];
  const toCreate: any[] = [];

  for (const dep of deposits) {
    const existing = await findPaymentSessionsByDeposit(dep.id);
    if (existing?.length) continue;

    toCreate.push({
      id: uuidv4(),
      deposit_id: dep.id,
      provider: "manual",
      session_payload: { instructions: `Seed bank transfer for ${dep.id}` },
      status: "PENDING",
      expires_at: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
      created_at: new Date(),
      updated_at: new Date(),
    });
  }

  if (!toCreate.length) {
    console.log("No payment sessions to create");
    return;
  }

  try {
    await bulkCreatePaymentSessions(toCreate);
    console.log(`Created ${toCreate.length} payment sessions`);
  } catch (err) {
    console.error("bulkCreatePaymentSessions failed", err);
  }
};

if (require.main === module) {
  seedPaymentSessions().catch((e) => {
    console.error(e);
    process.exit(1);
  });
}
