import "@/models";
import * as modelsModule from "@/models";

const resolve = () => {
  if ((modelsModule as any).db && (modelsModule as any).db.FinancingRecoItem)
    return (modelsModule as any).db.FinancingRecoItem;
  if ((modelsModule as any).FinancingRecoItem)
    return (modelsModule as any).FinancingRecoItem;
  if (
    (modelsModule as any).sequelize &&
    (modelsModule as any).sequelize.models &&
    (modelsModule as any).sequelize.models.FinancingRecoItem
  )
    return (modelsModule as any).sequelize.models.FinancingRecoItem;
  const def = (modelsModule as any).default;
  if (def && def.models && def.models.FinancingRecoItem)
    return def.models.FinancingRecoItem;
  throw new Error("Cannot resolve FinancingRecoItem model from '@/models'");
};

const Model = resolve();

const findAllFinancingRecoItems = (args?: any) =>
  Model.findAll({ ...(args ? { ...args } : {}) });
const createFinancingRecoItem = (data: any, opts?: any) =>
  Model.create({ ...(data || {}) }, { ...(opts || {}) });
const bulkCreateFinancingRecoItems = (rows: any[], opts?: any) =>
  Model.bulkCreate(rows, { ...(opts || {}) });

export {
  findAllFinancingRecoItems,
  createFinancingRecoItem,
  bulkCreateFinancingRecoItems,
};
