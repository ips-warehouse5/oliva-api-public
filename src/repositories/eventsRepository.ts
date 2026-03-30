import { db } from "../models";
const { Event } = db;

const createEventRecord = (data: any, options?: any) =>
  Event.create({ ...data, ts: data.ts || new Date() }, { ...(options || {}) });

const findOneEvent = (args: any) => {
  return Event.findOne({
    ...(args ? { ...args } : {}),
  });
};

const findAllEvents = (args: any) => {
  return Event.findAll({
    ...(args ? { ...args } : {}),
  });
};

const eventsFindAndCountAll = (args: any) => {
  return Event.findAndCountAll({
    ...(args ? { ...args } : {}),
  });
};

const createEvent = (args: any, otherArgs?: any) => {
  return Event.create(
    {
      ...(args ? { ...args } : {}),
    },
    {
      ...(otherArgs ? { ...otherArgs } : {}),
    }
  );
};

const bulkCreateEvents = (data: any[], otherArgs?: any) => {
  return Event.bulkCreate(data, {
    ...(otherArgs ? { ...otherArgs } : {}),
  });
};

const updateEvent = (data: any, args: any) => {
  return Event.update(data, {
    ...(args ? { ...args } : {}),
  });
};

const deleteEvent = (args: any) => {
  return Event.destroy({
    ...(args ? { ...args } : {}),
  });
};

const findByUserId = (userId: string, args?: any) => {
  return Event.findAll({
    where: { user_id: userId },
    order: [["ts", "DESC"]],
    ...(args ? { ...args } : {}),
  });
};

const findByListingId = (listingId: string, args?: any) => {
  return Event.findAll({
    where: { listing_id: listingId },
    order: [["ts", "DESC"]],
    ...(args ? { ...args } : {}),
  });
};

const countByType = (type: string, args?: any) => {
  return Event.count({
    where: { type },
    ...(args ? { ...args } : {}),
  });
};

export {
  createEventRecord,
  findOneEvent,
  findAllEvents,
  eventsFindAndCountAll,
  createEvent,
  bulkCreateEvents,
  updateEvent,
  deleteEvent,
  findByUserId,
  findByListingId,
  countByType,
};
