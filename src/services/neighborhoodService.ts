import {
  findCompsById,
  findDeepDiveById,
  findMarketById,
} from "@/repositories/NeighborhoodRepository";
import { Transaction } from "sequelize";

export const getMarket = async (id: string, tx?: Transaction) => {
  return findMarketById(id, { transaction: tx });
};
export const getComps = async (id: string, tx?: Transaction) => {
  return findCompsById(id, { transaction: tx });
};
export const getDeepDive = async (id: string, tx?: Transaction) => {
  return findDeepDiveById(id, { transaction: tx });
};
