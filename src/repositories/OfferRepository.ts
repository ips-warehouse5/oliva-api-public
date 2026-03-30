import { db } from "../models";

const { Offer } = db;

const findOneOffer = (args: any) => {
  return Offer.findOne({
    ...(args ? { ...args } : {}),
  });
};

const findAllOffers = (args: any) => {
  return Offer.findAll({
    ...(args ? { ...args } : {}),
  });
};

const findOfferByListingAndBuyer = (listingId: string, buyerId: string) => {
  return Offer.findOne({
    where: { listing_id: listingId, buyer_id: buyerId },
  });
};

const createOffer = (args: any, otherArgs?: any) => {
  return Offer.create(
    {
      ...(args ? { ...args } : {}),
    },
    {
      ...(otherArgs ? { ...otherArgs } : {}),
    }
  );
};

const bulkCreateOffers = (rows: any[], otherArgs?: any) => {
  return Offer.bulkCreate(rows, { ...(otherArgs ? { ...otherArgs } : {}) });
};

const updateOffer = (data: any, args: any) => {
  return Offer.update(data, {
    ...(args ? { ...args } : {}),
  });
};

const offerFindAndCountAll = (data: any) => {
  return Offer.findAndCountAll({
    ...(data ? { ...data } : {}),
  });
};

export {
  findOneOffer,
  findAllOffers,
  findOfferByListingAndBuyer,
  createOffer,
  bulkCreateOffers,
  updateOffer,
  offerFindAndCountAll,
};
