import {
  findOneEmploymentStatus,
  createEmploymentStatus,
  updateEmploymentStatus,
  findEmploymentStatusById,
  employmentStatusFindAndCountAll,
  softDeleteEmploymentStatus,
} from "../repositories/EmploymentStatusRepository";
import {
  findOneLenderProduct,
  updateLenderProduct,
} from "../repositories/LenderProductsRepository";
import { Op } from "sequelize";

export const createEmploymentStatusService = async (data: {
  code: string;
  label: string;
  is_active?: boolean;
  sort_order?: number;
}) => {
  try {
    // Check if code already exists
    const existingStatus = await findOneEmploymentStatus({
      where: { code: data.code, deleted_at: null },
    });

    if (existingStatus) {
      throw new Error(
        `Employment status with code '${data.code}' already exists`
      );
    }

    const employmentStatus = await createEmploymentStatus({
      code: data.code,
      label: data.label,
      is_active: data.is_active ?? true,
      sort_order: data.sort_order ?? 0,
    });

    return employmentStatus;
  } catch (error) {
    throw error;
  }
};

export const updateEmploymentStatusService = async (
  id: string,
  data: {
    code?: string;
    label?: string;
    is_active?: boolean;
    sort_order?: number;
  }
) => {
  try {
    const existingStatus = await findEmploymentStatusById(id);

    if (!existingStatus) {
      throw new Error("Employment status not found");
    }

    // Check if code already exists (if updating code)
    if (data.code && data.code !== existingStatus.code) {
      const codeExists = await findOneEmploymentStatus({
        where: {
          code: data.code,
          deleted_at: null,
          id: { [Op.ne]: id },
        },
      });

      if (codeExists) {
        throw new Error(
          `Employment status with code '${data.code}' already exists`
        );
      }
    }

    await updateEmploymentStatus(
      {
        code: data.code,
        label: data.label,
        is_active: data.is_active,
        sort_order: data.sort_order,
        updated_at: new Date(),
      },
      { where: { id } }
    );

    return await findEmploymentStatusById(id);
  } catch (error) {
    throw error;
  }
};

export const deleteEmploymentStatusService = async (id: string) => {
  try {
    const existingStatus = await findEmploymentStatusById(id);

    if (!existingStatus) {
      throw new Error("Employment status not found");
    }

    await softDeleteEmploymentStatus(id);
  } catch (error) {
    throw error;
  }
};

export const getEmploymentStatusByIdService = async (id: string) => {
  try {
    const employmentStatus = await findEmploymentStatusById(id);

    if (!employmentStatus) {
      throw new Error("Employment status not found");
    }

    return employmentStatus;
  } catch (error) {
    throw error;
  }
};

export const getAllEmploymentStatusesService = async ({
  is_active,
}: {
  is_active?: boolean;
}) => {
  try {
    const whereCondition: any = {
      deleted_at: null,
    };

    if (typeof is_active !== "undefined") {
      whereCondition.is_active = is_active;
    }


    const { rows } = await employmentStatusFindAndCountAll({
      where: whereCondition,
      attributes: ["id", "label", "sort_order", "is_active", "created_at"],
      order: [
        ["sort_order", "ASC"],
        ["label", "ASC"],
      ],
    });

    const formattedStatuses = rows.map((status: any) => {
      return {
        ...status.toJSON(),
        label_length: status.label ? status.label.length : null, // optional derived field
      };
    });
 
    return formattedStatuses;
  } catch (error) {
    throw error;
  }
};

export const addEmploymentStatusToLenderProductService = async (
  lenderProductId: string,
  employmentStatusId: string
) => {
  try {
    // Verify employment status exists
    const employmentStatus = await findEmploymentStatusById(employmentStatusId);
    if (!employmentStatus) {
      throw new Error("Employment status not found");
    }

    // Verify lender product exists
    const lenderProduct = await findOneLenderProduct({
      where: { id: lenderProductId, deleted_at: null },
    });
    if (!lenderProduct) {
      throw new Error("Lender product not found");
    }

    // Get current employment_allowed array
    let employmentAllowed: string[] = [];
    if (lenderProduct.employment_allowed) {
      employmentAllowed = Array.isArray(lenderProduct.employment_allowed)
        ? lenderProduct.employment_allowed
        : [];
    }

    // Check if employment status already exists
    if (employmentAllowed.includes(employmentStatusId)) {
      throw new Error("Employment status already added to this lender product");
    }

    // Add employment status ID to the array
    employmentAllowed.push(employmentStatusId);

    // Update lender product
    await updateLenderProduct(
      {
        employment_allowed: employmentAllowed,
        updated_at: new Date(),
      },
      { where: { id: lenderProductId } }
    );

    // Fetch and return updated lender product
    const updatedProduct = await findOneLenderProduct({
      where: { id: lenderProductId },
    });

    return updatedProduct;
  } catch (error) {
    throw error;
  }
};

export const removeEmploymentStatusFromLenderProductService = async (
  lenderProductId: string,
  employmentStatusId: string
) => {
  try {
    // Verify employment status exists
    const employmentStatus = await findEmploymentStatusById(employmentStatusId);
    if (!employmentStatus) {
      throw new Error("Employment status not found");
    }

    // Verify lender product exists
    const lenderProduct = await findOneLenderProduct({
      where: { id: lenderProductId, deleted_at: null },
    });
    if (!lenderProduct) {
      throw new Error("Lender product not found");
    }

    // Get current employment_allowed array
    let employmentAllowed: string[] = [];
    if (lenderProduct.employment_allowed) {
      employmentAllowed = Array.isArray(lenderProduct.employment_allowed)
        ? lenderProduct.employment_allowed
        : [];
    }

    // Check if employment status exists in the array
    if (!employmentAllowed.includes(employmentStatusId)) {
      throw new Error("Employment status not found in this lender product");
    }

    // Remove employment status ID from the array
    employmentAllowed = employmentAllowed.filter(id => id !== employmentStatusId);

    // Update lender product
    await updateLenderProduct(
      {
        employment_allowed: employmentAllowed,
        updated_at: new Date(),
      },
      { where: { id: lenderProductId } }
    );

    // Fetch and return updated lender product
    const updatedProduct = await findOneLenderProduct({
      where: { id: lenderProductId },
    });

    return updatedProduct;
  } catch (error) {
    throw error;
  }
};
