import { Transaction } from "sequelize";
import {
  findOneOffer,
  findAllOffers,
  createOffer as repoCreateOffer,
  updateOffer as repoUpdateOffer,
} from "@/repositories/OfferRepository";

export const getOfferById = async (id: string, transaction?: Transaction) => {
  return findOneOffer({ where: { id }, transaction });
};

export const listOffers = async (
  filters: any = {},
  transaction?: Transaction
) => {
  const { listing_id, buyer_id, status, limit = 50, offset = 0 } = filters;
  const where: any = {};
  if (listing_id) where.listing_id = listing_id;
  if (buyer_id) where.buyer_id = buyer_id;
  if (status) where.status = status;
  return findAllOffers({
    where,
    limit,
    offset,
    order: [["created_at", "DESC"]],
    transaction,
  });
};

export const createOffer = async (payload: any, transaction?: Transaction) => {
  const now = new Date();
  const toCreate = { ...payload, created_at: now, updated_at: now };
  return repoCreateOffer(toCreate, { transaction });
};

export const patchOffer = async (
  id: string,
  patch: any,
  transaction?: Transaction
) => {
  const now = new Date();
  const [count] = await repoUpdateOffer(
    { ...patch, updated_at: now },
    { where: { id }, transaction }
  );
  if (count === 0) return null;
  return findOneOffer({ where: { id }, transaction });
};
