import { db } from "../models";

const { KycVerification } = db;

const findOneKycVerification = (args: any) => {
  return KycVerification.findOne({
    ...(args ? { ...args } : {}),
  });
};

const findAllKycVerifications = (args: any) => {
  return KycVerification.findAll({
    ...(args ? { ...args } : {}),
  });
};

const createKycVerification = (args: any, otherArgs?: any) => {
  return KycVerification.create(
    {
      ...(args ? { ...args } : {}),
    },
    {
      ...(otherArgs ? { ...otherArgs } : {}),
    }
  );
};

const bulkCreateKycVerifications = (data: any[], otherArgs?: any) => {
  return KycVerification.bulkCreate(data, {
    ...(otherArgs ? { ...otherArgs } : {}),
  });
};

const updateKycVerification = (data: any, args: any) => {
  return KycVerification.update(data, {
    ...(args ? { ...args } : {}),
  });
};

const deleteKycVerification = (args: any) => {
  return KycVerification.destroy({
    ...(args ? { ...args } : {}),
  });
};

const kycVerificationFindAndCountAll = (data: any) => {
  return KycVerification.findAndCountAll({
    ...(data ? { ...data } : {}),
  });
};

const findKycVerificationWithComponents = (verificationId: string) => {
  return KycVerification.findOne({
    where: { id: verificationId },
    include: [
      {
        model: db.User,
        as: "user",
        attributes: ["id", "email", "first_name", "last_name"],
      },
      {
        model: db.KycComponent,
        as: "components",
      },
      {
        model: db.KycWebhookEvent,
        as: "webhook_events",
      },
    ],
  });
};

const findUserKycVerifications = (userId: string, includeDeleted = false) => {
  const whereClause: any = { user_id: userId };

  if (!includeDeleted) {
    whereClause.deleted_at = null;
  }

  return KycVerification.findAll({
    where: whereClause,
    include: [
      {
        model: db.KycComponent,
        as: "components",
      },
    ],
    order: [["created_at", "DESC"]],
  });
};

const findKycVerificationByProviderRef = (providerRef: string) => {
  return KycVerification.findOne({
    where: {
      provider_ref: providerRef,
      deleted_at: null,
    },
  });
};

const countVerificationsByStatus = (userId?: string) => {
  const whereClause: any = { deleted_at: null };

  if (userId) {
    whereClause.user_id = userId;
  }

  return KycVerification.findAll({
    where: whereClause,
    attributes: [
      "status",
      [db.sequelize.fn("COUNT", db.sequelize.col("id")), "count"],
    ],
    group: ["status"],
  });
};

export {
  findOneKycVerification,
  findAllKycVerifications,
  createKycVerification,
  updateKycVerification,
  deleteKycVerification,
  kycVerificationFindAndCountAll,
  bulkCreateKycVerifications,
  findKycVerificationWithComponents,
  findUserKycVerifications,
  findKycVerificationByProviderRef,
  countVerificationsByStatus,
};
