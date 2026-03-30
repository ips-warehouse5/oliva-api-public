import { createError } from "@/helpers/common";
import {
  financingApplicationsFindAndCountAll,
  findFinancingApplicationWithDetails,
  updateFinancingApplication,
  deleteFinancingApplication,
} from "@/repositories/FinancingApplicationsRepository";

export const getAllFinancingApplications = async (filters: any) => {
  return financingApplicationsFindAndCountAll({
    where: {
      ...(filters.status ? { status: filters.status } : {}),
      ...(filters.user_id ? { user_id: filters.user_id } : {}),
      ...(filters.financing_type
        ? { financing_type: filters.financing_type }
        : {}),
      deleted_at: null,
    },
    order: [["created_at", "DESC"]],
    limit: filters.limit || 20,
    offset: filters.offset || 0,
  });
};

export const getFinancingApplicationById = async (id: string) => {
  return findFinancingApplicationWithDetails(id);
};

export const updateFinancingApplicationStatus = async (
  id: string,
  status: string
) => {
  const existingApplication = await findFinancingApplicationWithDetails(id);
  if (!existingApplication) {
    throw createError(
      "Application with ID does not exists",
      "APPLICATION DOES NOT EXISTS",
      409
    );
  }
  return updateFinancingApplication({ status }, { where: { id } });
};

export const deleteFinancingApplicationById = async (id: string) => {
  const existingApplication = await findFinancingApplicationWithDetails(id);
  if (!existingApplication) {
    throw createError(
      "Application with ID does not exists",
      "APPLICATION DOES NOT EXISTS",
      409
    );
  }

  return deleteFinancingApplication({ where: { id } });
};
