import { db } from "../models";

const { KycComponent } = db;

const findOneKycComponent = (args: any) => {
  return KycComponent.findOne({
    ...(args ? { ...args } : {}),
  });
};

const findAllKycComponents = (args: any) => {
  return KycComponent.findAll({
    ...(args ? { ...args } : {}),
  });
};

const createKycComponent = (args: any, otherArgs?: any) => {
  return KycComponent.create(
    {
      ...(args ? { ...args } : {}),
    },
    {
      ...(otherArgs ? { ...otherArgs } : {}),
    }
  );
};

const bulkCreateKycComponents = (data: any[], otherArgs?: any) => {
  return KycComponent.bulkCreate(data, {
    ...(otherArgs ? { ...otherArgs } : {}),
  });
};

const updateKycComponent = (data: any, args: any) => {
  return KycComponent.update(data, {
    ...(args ? { ...args } : {}),
  });
};

const deleteKycComponent = (args: any) => {
  return KycComponent.destroy({
    ...(args ? { ...args } : {}),
  });
};

const kycComponentFindAndCountAll = (data: any) => {
  return KycComponent.findAndCountAll({
    ...(data ? { ...data } : {}),
  });
};

const findComponentsByKycId = (kycId: string, includeDeleted = false) => {
  const whereClause: any = { kyc_id: kycId };

  if (!includeDeleted) {
    whereClause.deleted_at = null;
  }

  return KycComponent.findAll({
    where: whereClause,
    order: [["component_order", "ASC"]],
  });
};

const findComponentsByKind = (kind: string, args?: any) => {
  return KycComponent.findAll({
    where: {
      kind: kind,
      deleted_at: null,
    },
    ...(args ? { ...args } : {}),
  });
};

const findFailedComponents = (kycId: string) => {
  return KycComponent.findAll({
    where: {
      kyc_id: kycId,
      status: "failed",
      deleted_at: null,
    },
    order: [["component_order", "ASC"]],
  });
};

export {
  findOneKycComponent,
  findAllKycComponents,
  createKycComponent,
  bulkCreateKycComponents,
  updateKycComponent,
  deleteKycComponent,
  kycComponentFindAndCountAll,
  findComponentsByKycId,
  findComponentsByKind,
  findFailedComponents,
};
