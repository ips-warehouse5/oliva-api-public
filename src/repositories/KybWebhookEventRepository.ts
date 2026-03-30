import "@/models";
import * as modelsModule from "@/models";

const resolveModel = (): any => {
  if ((modelsModule as any).db && (modelsModule as any).db.KybWebhookEvent) {
    return (modelsModule as any).db.KybWebhookEvent;
  }
  if ((modelsModule as any).KybWebhookEvent) {
    return (modelsModule as any).KybWebhookEvent;
  }
  if (
    (modelsModule as any).sequelize &&
    (modelsModule as any).sequelize.models &&
    (modelsModule as any).sequelize.models.KybWebhookEvent
  ) {
    return (modelsModule as any).sequelize.models.KybWebhookEvent;
  }
  const def = (modelsModule as any).default;
  if (def && def.models && def.models.KybWebhookEvent) {
    return def.models.KybWebhookEvent;
  }
  if (def && def.db && def.db.KybWebhookEvent) {
    return def.db.KybWebhookEvent;
  }
  throw new Error(
    "KybWebhookEventRepository: cannot resolve KybWebhookEvent model from '@/models'"
  );
};

const Model = resolveModel();

const findAllKybWebhookEvents = (args?: any) =>
  Model.findAll({ ...(args ? { ...args } : {}) });
const findOneKybWebhookEvent = (args?: any) =>
  Model.findOne({ ...(args ? { ...args } : {}) });
const findAndCountAllKybWebhookEvents = (args?: any) =>
  Model.findAndCountAll({ ...(args ? { ...args } : {}) });

const findByKybId = (kybId: string, args?: any) =>
  Model.findAll({ where: { kyb_id: kybId }, ...(args ? { ...args } : {}) });

const createKybWebhookEvent = (data: any, opts?: any) =>
  Model.create(
    { ...(data ? { ...data } : {}) },
    { ...(opts ? { ...opts } : {}) }
  );
const bulkCreateKybWebhookEvents = (rows: any[], opts?: any) =>
  Model.bulkCreate(rows, { ...(opts ? { ...opts } : {}) });

const updateKybWebhookEvent = (data: any, args?: any) =>
  Model.update(data, { ...(args ? { ...args } : {}) });
const deleteKybWebhookEvent = (args?: any) =>
  Model.destroy({ ...(args ? { ...args } : {}) });

export {
  findAllKybWebhookEvents,
  findOneKybWebhookEvent,
  findAndCountAllKybWebhookEvents,
  findByKybId,
  createKybWebhookEvent,
  bulkCreateKybWebhookEvents,
  updateKybWebhookEvent,
  deleteKybWebhookEvent,
};
