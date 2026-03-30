import { db } from "../models";

const { KycWebhookEvent } = db;

const findOneKycWebhookEvent = (args: any) => {
  return KycWebhookEvent.findOne({
    ...(args ? { ...args } : {}),
  });
};

const findAllKycWebhookEvents = (args: any) => {
  return KycWebhookEvent.findAll({
    ...(args ? { ...args } : {}),
  });
};

const createKycWebhookEvent = (args: any, otherArgs?: any) => {
  return KycWebhookEvent.create(
    {
      ...(args ? { ...args } : {}),
    },
    {
      ...(otherArgs ? { ...otherArgs } : {}),
    }
  );
};

const bulkCreateKycWebhookEvents = (data: any[], otherArgs?: any) => {
  return KycWebhookEvent.bulkCreate(data, {
    ...(otherArgs ? { ...otherArgs } : {}),
  });
};

const updateKycWebhookEvent = (data: any, args: any) => {
  return KycWebhookEvent.update(data, {
    ...(args ? { ...args } : {}),
  });
};

const kycWebhookEventFindAndCountAll = (data: any) => {
  return KycWebhookEvent.findAndCountAll({
    ...(data ? { ...data } : {}),
  });
};

const findWebhookEventsByProvider = (provider: string, args?: any) => {
  return KycWebhookEvent.findAll({
    where: {
      provider: provider,
    },
    order: [["received_at", "DESC"]],
    ...(args ? { ...args } : {}),
  });
};

const findUnprocessedWebhookEvents = (args?: any) => {
  return KycWebhookEvent.findAll({
    where: {
      processed_at: null,
    },
    order: [["received_at", "ASC"]],
    ...(args ? { ...args } : {}),
  });
};

const findWebhookEventsByKycId = (kycId: string) => {
  return KycWebhookEvent.findAll({
    where: {
      kyc_id: kycId,
    },
    order: [["received_at", "DESC"]],
  });
};

export {
  findOneKycWebhookEvent,
  findAllKycWebhookEvents,
  createKycWebhookEvent,
  bulkCreateKycWebhookEvents,
  updateKycWebhookEvent,
  kycWebhookEventFindAndCountAll,
  findWebhookEventsByProvider,
  findUnprocessedWebhookEvents,
  findWebhookEventsByKycId,
};
