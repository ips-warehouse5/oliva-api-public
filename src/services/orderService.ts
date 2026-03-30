import { Transaction } from "sequelize";
import { v4 as uuidv4 } from "uuid";
import {
  createOrderRecord,
  findOrderById,
  findOrderByIdempotencyKey,
} from "@/repositories/OrderRepository";
import { createActionLog as repoCreateActionLog } from "@/repositories/ActionLogRepository";
import {
  findAllDepositsForProcess,
  createDeposit as repoCreateDeposit,
} from "@/repositories/DepositRepository";
import { createPaymentSession as repoCreatePaymentSession } from "@/repositories/PaymentSessionRepository";

export const getOrderById = async (id: string, transaction?: Transaction) => {
  return findOrderById(id, { transaction });
};

export const createOrder = async (payload: any, transaction?: Transaction) => {
  const tx = transaction;
  const now = new Date();

  const idempotencyKey = payload.idempotency_key || null;
  if (idempotencyKey) {
    const existing = await findOrderByIdempotencyKey(idempotencyKey, {
      transaction: tx,
    });
    if (existing) return existing;
  }

  const items = Array.isArray(payload.items) ? payload.items : [];
  const subtotal = items.reduce(
    (s: number, it: any) => s + Number(it.unit_price) * Number(it.quantity),
    0
  );
  const total = subtotal;

  const orderId = uuidv4();
  const orderRecord = {
    id: orderId,
    closing_process_id: payload.closing_process_id,
    buyer_id: payload.buyer_id,
    currency: payload.currency,
    items,
    subtotal,
    total,
    metadata: payload.metadata || {},
    idempotency_key: idempotencyKey,
    created_at: now,
    updated_at: now,
  };

  await createOrderRecord(orderRecord, { transaction: tx });

  const deposits = await findAllDepositsForProcess(payload.closing_process_id);
  if (!deposits || deposits.length === 0) {
    await repoCreateDeposit(
      {
        id: uuidv4(),
        closing_process_id: payload.closing_process_id,
        amount: total,
        currency: payload.currency,
        status: "AWAITING_PAYMENT",
        provider_meta: { created_for_order: orderId },
        created_at: now,
        updated_at: now,
      },
      { transaction: tx }
    );
  } else {
    const deposit = deposits[0];
    await repoCreatePaymentSession(
      {
        id: uuidv4(),
        deposit_id: deposit.id,
        provider: "manual",
        session_payload: {
          instructions: `Pay for order ${orderId}`,
          order_id: orderId,
        },
        status: "PENDING",
        expires_at: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
        created_at: now,
        updated_at: now,
      },
      { transaction: tx }
    );
  }

  await repoCreateActionLog(
    {
      id: uuidv4(),
      closing_process_id: payload.closing_process_id,
      actor_id: payload.buyer_id,
      actor_role: "BUYER",
      action_type: "create_order",
      payload: { order_id: orderId, subtotal, items_count: items.length },
      idempotency_key: idempotencyKey || `order-${orderId}`,
      created_at: now,
    },
    { transaction: tx }
  );

  return orderRecord;
};
