import { db } from "@/models";

const { CalculatorSession } = db;

const findOneCalculatorSession = (args: any) => {
  return CalculatorSession.findOne({
    ...(args ? { ...args } : {}),
  });
};

const findAllCalculatorSessions = (args: any) => {
  return CalculatorSession.findAll({
    ...(args ? { ...args } : {}),
  });
};

const createCalculatorSession = (args: any, otherArgs?: any) => {
  return CalculatorSession.create(
    {
      ...(args ? { ...args } : {}),
    },
    {
      ...(otherArgs ? { ...otherArgs } : {}),
    }
  );
};

const updateCalculatorSession = (data: any, args: any) => {
  return CalculatorSession.update(data, {
    ...(args ? { ...args } : {}),
  });
};

const deleteCalculatorSession = (args: any) => {
  return CalculatorSession.destroy({
    ...(args ? { ...args } : {}),
  });
};

const calculatorSessionsFindAndCountAll = (data: any) => {
  return CalculatorSession.findAndCountAll({
    ...(data ? { ...data } : {}),
  });
};

const findByListingId = (listingId: string, args?: any) => {
  return CalculatorSession.findAll({
    where: { listing_id: listingId, deleted_at: null },
    order: [["created_at", "DESC"]],
    ...(args ? { ...args } : {}),
  });
};

const findByUserId = (userId: string, args?: any) => {
  return CalculatorSession.findAll({
    where: { user_id: userId, deleted_at: null },
    order: [["created_at", "DESC"]],
    ...(args ? { ...args } : {}),
  });
};

const findLatestByUserAndListing = (
  userId: string,
  listingId: string,
  args?: any
) => {
  return CalculatorSession.findOne({
    where: { user_id: userId, listing_id: listingId, deleted_at: null },
    order: [["created_at", "DESC"]],
    ...(args ? { ...args } : {}),
  });
};

const bulkCreateCalculatorSessions = (data: any[], otherArgs?: any) => {
  return CalculatorSession.bulkCreate(data, {
    ...(otherArgs ? { ...otherArgs } : {}),
  });
};

const countSessionsForUser = (userId: string, args?: any) => {
  return CalculatorSession.count({
    where: { user_id: userId, deleted_at: null },
    ...(args ? { ...args } : {}),
  });
};

export {
  findOneCalculatorSession,
  findAllCalculatorSessions,
  createCalculatorSession,
  updateCalculatorSession,
  deleteCalculatorSession,
  calculatorSessionsFindAndCountAll,
  findByListingId,
  findByUserId,
  findLatestByUserAndListing,
  bulkCreateCalculatorSessions,
  countSessionsForUser,
};
