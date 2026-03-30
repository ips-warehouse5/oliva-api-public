import "@/models";
import * as modelsModule from "@/models";
import { Transaction } from "sequelize";

const resolveModels = (): any => {
  const m =
    (modelsModule as any).db ||
    (modelsModule as any).default?.db ||
    (modelsModule as any);
  if (!m)
    throw new Error(
      "OffPlanPaymentPlanRepository: cannot resolve models from '@/models'"
    );
  const OffPlanPaymentPlan =
    m.OffPlanPaymentPlan || (m.models && m.models.OffPlanPaymentPlan);
  if (!OffPlanPaymentPlan)
    throw new Error(
      "OffPlanPaymentPlanRepository: OffPlanPaymentPlan model not found in '@/models'"
    );
  return { OffPlanPaymentPlan };
};

const { OffPlanPaymentPlan } = resolveModels();

export const findAllOffPlanPaymentPlan = (args?: any) =>
  OffPlanPaymentPlan.findAll({ ...(args ? { ...args } : {}) });

export const findOneOffPlanPaymentPlan = (args?: any) =>
  OffPlanPaymentPlan.findOne({ ...(args ? { ...args } : {}) });

export const findByListingId = (listingId: string, args?: any) =>
  OffPlanPaymentPlan.findAll({
    where: { listing_id: listingId },
    ...(args ? { ...args } : {}),
  });

export const createOffPlanPaymentPlan = (
  data: any,
  opts?: { transaction?: Transaction }
) =>
  OffPlanPaymentPlan.create(
    data,
    ...(opts ? [{ transaction: opts.transaction }] : [])
  );

export const bulkCreateOffPlanPaymentPlan = (
  rows: any[],
  opts?: { transaction?: Transaction }
) =>
  OffPlanPaymentPlan.bulkCreate(
    rows,
    ...(opts ? [{ transaction: opts.transaction }] : [])
  );

export const updateOffPlanPaymentPlan = (data: any, args?: any) =>
  OffPlanPaymentPlan.update(data, { ...(args ? { ...args } : {}) });

export const deleteOffPlanPaymentPlan = (args?: any) =>
  OffPlanPaymentPlan.destroy({ ...(args ? { ...args } : {}) });
