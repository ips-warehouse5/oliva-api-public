import "@/models";
import * as modelsModule from "@/models";

const resolveModel = (): any => {
  if ((modelsModule as any).db && (modelsModule as any).db.KybVerification) {
    return (modelsModule as any).db.KybVerification;
  }
  if ((modelsModule as any).KybVerification) {
    return (modelsModule as any).KybVerification;
  }
  if (
    (modelsModule as any).sequelize &&
    (modelsModule as any).sequelize.models &&
    (modelsModule as any).sequelize.models.KybVerification
  ) {
    return (modelsModule as any).sequelize.models.KybVerification;
  }
  const def = (modelsModule as any).default;
  if (def && def.models && def.models.KybVerification) {
    return def.models.KybVerification;
  }
  if (def && def.db && def.db.KybVerification) {
    return def.db.KybVerification;
  }
  throw new Error(
    "KybVerificationRepository: cannot resolve KybVerification model from '@/models'"
  );
};

const Model = resolveModel();

const findAllKybVerifications = (args?: any) =>
  Model.findAll({ ...(args ? { ...args } : {}) });
const findOneKybVerification = (args?: any) =>
  Model.findOne({ ...(args ? { ...args } : {}) });
const findAndCountAllKybVerifications = (args?: any) =>
  Model.findAndCountAll({ ...(args ? { ...args } : {}) });

const findByUserId = (userId: string, args?: any) =>
  Model.findAll({ where: { user_id: userId }, ...(args ? { ...args } : {}) });

const createKybVerification = (data: any, opts?: any) =>
  Model.create(
    { ...(data ? { ...data } : {}) },
    { ...(opts ? { ...opts } : {}) }
  );
const bulkCreateKybVerifications = (rows: any[], opts?: any) =>
  Model.bulkCreate(rows, { ...(opts ? { ...opts } : {}) });

const updateKybVerification = (data: any, args?: any) =>
  Model.update(data, { ...(args ? { ...args } : {}) });
const deleteKybVerification = (args?: any) =>
  Model.destroy({ ...(args ? { ...args } : {}) });

export {
  findAllKybVerifications,
  findOneKybVerification,
  findAndCountAllKybVerifications,
  findByUserId,
  createKybVerification,
  bulkCreateKybVerifications,
  updateKybVerification,
  deleteKybVerification,
};
