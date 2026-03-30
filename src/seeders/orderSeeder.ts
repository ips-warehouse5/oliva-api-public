import { v4 as uuidv4 } from "uuid";
import { findAllClosingProcesses } from "@/repositories/ClosingProcessRepository";
import {
  findOrderByIdempotencyKey,
  createOrderRecord,
} from "@/repositories/OrderRepository";

export const seedOrders = async (perProcess = 1) => {
  console.log("Seeding orders");
  const procsResp = await findAllClosingProcesses({ where: {}, limit: 200 });
  const procs = Array.isArray(procsResp) ? procsResp : procsResp?.rows ?? [];
  const toCreate: any[] = [];

  for (const proc of procs) {
    for (let i = 0; i < perProcess; i++) {
      const idempotencyKey = `seed-order-${proc.id}-${i}`;
      const existing = await findOrderByIdempotencyKey(idempotencyKey);
      if (existing) continue;

      const items = [
        {
          sku: `seed-sku-${i + 1}`,
          name: "K&C Service",
          quantity: 1,
          unit_price: 5000,
        },
      ];
      const subtotal = items.reduce(
        (s: number, it: any) => s + Number(it.unit_price) * Number(it.quantity),
        0
      );
      const now = new Date();

      toCreate.push({
        id: uuidv4(),
        closing_process_id: proc.id,
        buyer_id: proc.buyer_id,
        items,
        subtotal,
        total: subtotal,
        currency: "INR",
        metadata: { seeded: true },
        idempotency_key: idempotencyKey,
        created_at: now,
        updated_at: now,
      });
    }
  }

  if (!toCreate.length) {
    console.log("No orders to create");
    return;
  }

  try {
    for (const row of toCreate) {
      await createOrderRecord(row);
    }
    console.log(`Created ${toCreate.length} orders`);
  } catch (err) {
    console.error("seedOrders failed", err);
  }
};

if (require.main === module) {
  seedOrders().catch((e) => {
    console.error(e);
    process.exit(1);
  });
}
