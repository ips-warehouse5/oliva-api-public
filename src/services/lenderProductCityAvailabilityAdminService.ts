import {
  findOneLenderProductCityAvailability,
  createLenderProductCityAvailability,
  updateLenderProductCityAvailability,
  findLenderProductCityAvailabilityById,
  lenderProductCityAvailabilityFindAndCountAll,
  deleteLenderProductCityAvailability,
  findByLenderProductAndCity,
  findByLenderProduct,
  findByCity,
  bulkCreateLenderProductCityAvailabilities,
} from "../repositories/LenderProductCityAvailabilityRepository";
import { findOneLenderProduct } from "../repositories/LenderProductsRepository";
import { findOneCity } from "../repositories/CitiesRepository";
import { Op } from "sequelize";

export const createLenderProductCityAvailabilityService = async (data: {
  lender_product_id: string;
  city_id: string;
  is_active?: boolean;
}) => {
  try {
    // Validate lender product exists
    const lenderProduct = await findOneLenderProduct({
      where: { id: data.lender_product_id },
    });

    if (!lenderProduct) {
      throw new Error("Lender product not found");
    }

    // Validate city exists
    const city = await findOneCity({
      where: { id: data.city_id },
    });

    if (!city) {
      throw new Error("City not found");
    }

    // Check if relationship already exists
    const existingAvailability = await findByLenderProductAndCity(
      data.lender_product_id,
      data.city_id
    );

    if (existingAvailability) {
      throw new Error(
        "This lender product is already configured for the specified city"
      );
    }

    const availability = await createLenderProductCityAvailability({
      lender_product_id: data.lender_product_id,
      city_id: data.city_id,
      is_active: data.is_active ?? true,
    });

    return await findLenderProductCityAvailabilityById(availability.id);
  } catch (error) {
    throw error;
  }
};

export const updateLenderProductCityAvailabilityService = async (
  id: string,
  data: {
    lender_product_id?: string;
    city_id?: string;
    is_active?: boolean;
  }
) => {
  try {
    const existingAvailability = await findLenderProductCityAvailabilityById(id);

    if (!existingAvailability) {
      throw new Error("Lender product city availability not found");
    }

    // Validate lender product exists (if updating)
    if (data.lender_product_id) {
      const lenderProduct = await findOneLenderProduct({
        where: { id: data.lender_product_id },
      });

      if (!lenderProduct) {
        throw new Error("Lender product not found");
      }
    }

    // Validate city exists (if updating)
    if (data.city_id) {
      const city = await findOneCity({
        where: { id: data.city_id },
      });

      if (!city) {
        throw new Error("City not found");
      }
    }

    // Check if new combination already exists (if updating either lender_product_id or city_id)
    if (data.lender_product_id || data.city_id) {
      const newLenderProductId = data.lender_product_id || existingAvailability.lender_product_id;
      const newCityId = data.city_id || existingAvailability.city_id;

      const conflictingAvailability = await findOneLenderProductCityAvailability({
        where: {
          lender_product_id: newLenderProductId,
          city_id: newCityId,
          id: { [Op.ne]: id },
        },
      });

      if (conflictingAvailability) {
        throw new Error(
          "This lender product is already configured for the specified city"
        );
      }
    }

    await updateLenderProductCityAvailability(
      {
        lender_product_id: data.lender_product_id,
        city_id: data.city_id,
        is_active: data.is_active,
        updated_at: new Date(),
      },
      { where: { id } }
    );

    return await findLenderProductCityAvailabilityById(id);
  } catch (error) {
    throw error;
  }
};

export const deleteLenderProductCityAvailabilityService = async (id: string) => {
  try {
    const existingAvailability = await findLenderProductCityAvailabilityById(id);

    if (!existingAvailability) {
      throw new Error("Lender product city availability not found");
    }

    await deleteLenderProductCityAvailability(id);
  } catch (error) {
    throw error;
  }
};

export const getLenderProductCityAvailabilityByIdService = async (id: string) => {
  try {
    const availability = await findLenderProductCityAvailabilityById(id);

    if (!availability) {
      throw new Error("Lender product city availability not found");
    }

    return availability;
  } catch (error) {
    throw error;
  }
};

export const getAllLenderProductCityAvailabilitiesService = async ({
  page = 1,
  limit = 12,
  is_active,
  lender_product_id,
  city_id,
}: {
  page?: number;
  limit?: number;
  is_active?: boolean;
  lender_product_id?: string;
  city_id?: string;
}) => {
  try {
    const whereCondition: any = {};

    if (typeof is_active !== "undefined") {
      whereCondition.is_active = is_active;
    }

    if (lender_product_id) {
      whereCondition.lender_product_id = lender_product_id;
    }

    if (city_id) {
      whereCondition.city_id = city_id;
    }

    const offset = (page - 1) * limit;

    const { count, rows } = await lenderProductCityAvailabilityFindAndCountAll({
      where: whereCondition,
      include: [
        {
          model: require("../models").db.LenderProducts,
          as: "lenderProduct",
          attributes: ["id", "product_code", "product_name"],
          include: [
            {
              model: require("../models").db.Lenders,
              as: "lender",
              attributes: ["id", "name"],
            },
          ],
        },
        {
          model: require("../models").db.City,
          as: "city",
          attributes: ["id", "name", "country_id"],
        },
      ],
      attributes: ["id", "lender_product_id", "city_id", "is_active", "created_at", "updated_at"],
      order: [
        ["created_at", "DESC"],
      ],
      limit,
      offset,
    });

    const totalPages = Math.ceil(count / limit);

    return {
      lender_product_city_availabilities: rows,
      pagination: {
        currentPage: page,
        totalPage: totalPages,
        totalRecords: count,
      },
    };
  } catch (error) {
    throw error;
  }
};

export const getLenderProductAvailabilitiesByCityService = async (city_id: string) => {
  try {
    const city = await findOneCity({
      where: { id: city_id },
    });

    if (!city) {
      throw new Error("City not found");
    }

    const availabilities = await findByCity(city_id);

    return {
      city: city,
      availabilities: availabilities,
    };
  } catch (error) {
    throw error;
  }
};

export const getCityAvailabilitiesByLenderProductService = async (lender_product_id: string) => {
  try {
    const lenderProduct = await findOneLenderProduct({
      where: { id: lender_product_id },
      include: [
        {
          model: require("../models").db.Lenders,
          as: "lender",
          attributes: ["id", "name"],
        },
      ],
    });

    if (!lenderProduct) {
      throw new Error("Lender product not found");
    }

    const availabilities = await findByLenderProduct(lender_product_id);

    return {
      lender_product: lenderProduct,
      availabilities: availabilities,
    };
  } catch (error) {
    throw error;
  }
};

export const bulkCreateLenderProductCityAvailabilitiesService = async (
  data: Array<{
    lender_product_id: string;
    city_id: string;
    is_active?: boolean;
  }>
) => {
  try {
    // Validate each entry
    for (const item of data) {
      const lenderProduct = await findOneLenderProduct({
        where: { id: item.lender_product_id },
      });

      if (!lenderProduct) {
        throw new Error(`Lender product not found: ${item.lender_product_id}`);
      }

      const city = await findOneCity({
        where: { id: item.city_id },
      });

      if (!city) {
        throw new Error(`City not found: ${item.city_id}`);
      }

      // Check for duplicates
      const existing = await findByLenderProductAndCity(
        item.lender_product_id,
        item.city_id
      );

      if (existing) {
        throw new Error(
          `Availability already exists for lender product ${item.lender_product_id} and city ${item.city_id}`
        );
      }
    }

    const formattedData = data.map(item => ({
      lender_product_id: item.lender_product_id,
      city_id: item.city_id,
      is_active: item.is_active ?? true,
    }));

    const results = await bulkCreateLenderProductCityAvailabilities(formattedData);

    return results;
  } catch (error) {
    throw error;
  }
};