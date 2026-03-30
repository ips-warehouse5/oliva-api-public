import "@/models";
import * as modelsModule from "@/models";

const resolveModel = (): any => {
  if ((modelsModule as any).db && (modelsModule as any).db.KybComponent) {
    return (modelsModule as any).db.KybComponent;
  }
  if ((modelsModule as any).KybComponent) {
    return (modelsModule as any).KybComponent;
  }
  if (
    (modelsModule as any).sequelize &&
    (modelsModule as any).sequelize.models &&
    (modelsModule as any).sequelize.models.KybComponent
  ) {
    return (modelsModule as any).sequelize.models.KybComponent;
  }
  const def = (modelsModule as any).default;
  if (def && def.models && def.models.KybComponent) {
    return def.models.KybComponent;
  }
  if (def && def.db && def.db.KybComponent) {
    return def.db.KybComponent;
  }
  throw new Error(
    "KybComponentsRepository: cannot resolve KybComponent model from '@/models'"
  );
};

const Model = resolveModel();

const findAllKybComponents = (args?: any) =>
  Model.findAll({ ...(args ? { ...args } : {}) });
const findOneKybComponent = (args?: any) =>
  Model.findOne({ ...(args ? { ...args } : {}) });
const findAndCountAllKybComponents = (args?: any) =>
  Model.findAndCountAll({ ...(args ? { ...args } : {}) });

const findByKybId = (kybId: string, args?: any) =>
  Model.findAll({ where: { kyb_id: kybId }, ...(args ? { ...args } : {}) });

const createKybComponent = (data: any, opts?: any) =>
  Model.create(
    { ...(data ? { ...data } : {}) },
    { ...(opts ? { ...opts } : {}) }
  );
const bulkCreateKybComponents = (rows: any[], opts?: any) =>
  Model.bulkCreate(rows, { ...(opts ? { ...opts } : {}) });

const updateKybComponent = (data: any, args?: any) =>
  Model.update(data, { ...(args ? { ...args } : {}) });
const deleteKybComponent = (args?: any) =>
  Model.destroy({ ...(args ? { ...args } : {}) });

export {
  findAllKybComponents,
  findOneKybComponent,
  findAndCountAllKybComponents,
  findByKybId,
  createKybComponent,
  bulkCreateKybComponents,
  updateKybComponent,
  deleteKybComponent,
};
