import { db } from "../models";

const { FinancingApplications } = db;

const findOneFinancingApplication = (args: any) => {
  return FinancingApplications.findOne({
    ...(args ? { ...args } : {}),
  });
};

const findAllFinancingApplications = (args: any) => {
  return FinancingApplications.findAll({
    ...(args ? { ...args } : {}),
  });
};

const createFinancingApplication = (args: any, otherArgs?: any) => {
  return FinancingApplications.create(
    {
      ...(args ? { ...args } : {}),
    },
    {
      ...(otherArgs ? { ...otherArgs } : {}),
    }
  );
};

const bulkCreateFinancingApplications = (data: any[], otherArgs?: any) => {
  return FinancingApplications.bulkCreate(data, {
    ...(otherArgs ? { ...otherArgs } : {}),
  });
};
const updateFinancingApplication = (data: any, args: any) => {
  const financeApplication = FinancingApplications.findOne({
    ...(args ? { ...args } : {}),
  });
  if (!financeApplication) {
    return;
  }
  return FinancingApplications.update(data, {
    ...(args ? { ...args } : {}),
  });
};

const deleteFinancingApplication = (args: any) => {
  return FinancingApplications.destroy({
    ...(args ? { ...args } : {}),
  });
};

const financingApplicationsFindAndCountAll = (data: any) => {
  return FinancingApplications.findAndCountAll({
    ...(data ? { ...data } : {}),
  });
};

const findFinancingApplicationWithDetails = (applicationId: string) => {
  return FinancingApplications.findOne({
    where: { id: applicationId },
    include: [
      {
        model: db.User,
        as: "user",
        attributes: ["id", "email", "first_name", "last_name", "phone"],
      },
      {
        model: db.LenderProducts,
        as: "lenderProduct",
        include: [
          {
            model: db.Lenders,
            as: "lender",
          },
          {
            model: db.FinancingTypes,
            as: "financing_type",
          },
        ],
      },
      {
        model: db.Language,
        as: "language",
      },
      {
        model: db.ApplicationDocuments,
        as: "documents",
        include: [
          {
            model: db.Files,
            as: "file",
          },
        ],
      },
    ],
  });
};

const findUserApplications = (userId: string, includeDeleted = false) => {
  const whereClause: any = { user_id: userId };

  if (!includeDeleted) {
    whereClause.deleted_at = null;
  }

  return FinancingApplications.findAll({
    where: whereClause,
    include: [
      {
        model: db.LenderProducts,
        as: "lenderProduct",
        include: [
          {
            model: db.Lenders,
            as: "lender",
          },
        ],
      },
    ],
    order: [["created_at", "DESC"]],
  });
};

const countApplicationsByStatus = (userId?: string) => {
  const whereClause: any = { deleted_at: null };

  if (userId) {
    whereClause.user_id = userId;
  }

  return FinancingApplications.findAll({
    where: whereClause,
    attributes: [
      "status",
      [db.sequelize.fn("COUNT", db.sequelize.col("id")), "count"],
    ],
    group: ["status"],
  });
};

const findByBuyerType = (buyerType: string, args?: any) => {
  return FinancingApplications.findAll({
    where: {
      buyer_type: buyerType,
      deleted_at: null,
    },
    order: [["created_at", "DESC"]],
    ...(args ? { ...args } : {}),
  });
};

const findByFinancingType = (financingType: string, args?: any) => {
  return FinancingApplications.findAll({
    where: {
      financing_type: financingType,
      deleted_at: null,
    },
    order: [["created_at", "DESC"]],
    ...(args ? { ...args } : {}),
  });
};

const findByLanguageCode = (languageCode: string, args?: any) => {
  return FinancingApplications.findAll({
    where: {
      language_code: languageCode,
      deleted_at: null,
    },
    order: [["created_at", "DESC"]],
    ...(args ? { ...args } : {}),
  });
};

const findByUserBuyerFinancing = (
  userId: string,
  buyerType: string,
  financingType: string,
  args?: any
) => {
  return FinancingApplications.findAll({
    where: {
      user_id: userId,
      buyer_type: buyerType,
      financing_type: financingType,
      deleted_at: null,
    },
    include: [
      {
        model: db.LenderProducts,
        as: "lenderProduct",
        include: [
          {
            model: db.Lenders,
            as: "lender",
          },
        ],
      },
      {
        model: db.Language,
        as: "language",
      },
    ],
    order: [["created_at", "DESC"]],
    ...(args ? { ...args } : {}),
  });
};

export {
  findOneFinancingApplication,
  findAllFinancingApplications,
  createFinancingApplication,
  updateFinancingApplication,
  deleteFinancingApplication,
  financingApplicationsFindAndCountAll,
  findFinancingApplicationWithDetails,
  findUserApplications,
  countApplicationsByStatus,
  findByBuyerType,
  findByFinancingType,
  findByLanguageCode,
  findByUserBuyerFinancing,
  bulkCreateFinancingApplications,
};
