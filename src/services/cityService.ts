import {
  findOneCity,
  findAllCity,
  createCity,
  updateCity,
  CityFindAndCountAll,
} from "../repositories/CitiesRepository";
import { findOneCountry } from "../repositories/CountriesRepository";
import { findAllLenderProducts } from "../repositories/LenderProductsRepository";
import { findAllLenderProductCityAvailability } from "@/repositories/LenderProductCityAvailabilityRepository";
import { findAllDownPaymentRule } from "@/repositories/DownPaymentRepository";
import { Op } from "sequelize";

export const createCityService = async (data: {
  country_id: string | number;
  name: string;
  is_active?: boolean;
}) => {
  try {
    const country = await findOneCountry({
      where: { id: data.country_id, deleted_at: null },
    });

    if (!country) {
      const err = new Error("Country not found");
      (err as any).status = 404;
      throw err;
    }

    //prevent duplicate city under same country
    const existing = await findOneCity({
      where: { country_id: data.country_id, name: data.name, deleted_at: null },
    });
    if (existing) {
      const err = new Error("City already exists for this country");
      (err as any).status = 409;
      throw err;
    }

    const city = await createCity({
      country_id: data.country_id,
      name: data.name,
      is_active: data.is_active ?? true,
    });

    return city;
  } catch (error) {
    throw error; // bubble up to controller
  }
};

export const getAllCitiesService = async ({
  is_active,
  country_id,
}: {
  is_active?: boolean;
  country_id?: string;
}) => {
  try {
    const whereCondition: any = {
      deleted_at: null,
    };

    if (typeof is_active !== "undefined") {
      whereCondition.is_active = is_active;
    }
    if (country_id) {
      whereCondition.country_id = country_id;
    }

    const { rows } = await CityFindAndCountAll({
      where: whereCondition,
      attributes: ["id", "country_id", "name", "is_active", "created_at"],
      order: [["name", "ASC"]],
    });

    const formattedCities = rows.map((city: any) => {
      return {
        ...city.toJSON(),
        name_length: city.name ? city.name.length : null,
      };
    });

    return formattedCities;
  } catch (error) {
    throw error;
  }
};

export const getCityByIdService = async (id: string) => {
  try {
    const city = await findOneCity({ where: { id, deleted_at: null } });
    if (!city) {
      throw new Error("City not found");
    }
    return city;
  } catch (error) {
    throw error;
  }
};

export const updateCityService = async (
  id: string,
  data: { country_id?: string; name?: string; is_active?: boolean }
) => {
  try {
    const existing = await findOneCity({ where: { id, deleted_at: null } });
    if (!existing) {
      throw new Error("City not found");
    }

    if (data.country_id) {
      const country = await findOneCountry({
        where: { id: data.country_id, deleted_at: null },
      });
      if (!country) {
        throw new Error("Country not found");
      }
    }

    await updateCity(
      {
        country_id: data.country_id,
        name: data.name,
        is_active: data.is_active,
        updated_at: new Date(),
      },
      { where: { id } }
    );

    return await findOneCity({ where: { id } });
  } catch (error) {
    throw error;
  }
};

export const deleteCityService = async (id: string) => {
  try {
    const existing = await findOneCity({ where: { id, deleted_at: null } });
    if (!existing) {
      throw new Error("City not found");
    }

    await updateCity({ deleted_at: new Date() }, { where: { id } });

    return { message: "City deleted successfully" };
  } catch (error) {
    throw error;
  }
};

export const getCitiesByFinancingTypeService = async (
  financingTypeId: string,
  countryId?: string
) => {
  try {
    // Step 1: Find all lender products with the given financing_type_id
    const lenderProducts = await findAllLenderProducts({
      where: {
        financing_type_id: financingTypeId,
        deleted_at: null,
        is_active: true,
      },
      attributes: ["id"],
    });

    if (lenderProducts.length === 0) {
      return [];
    }

    // Step 2: Extract lender product IDs
    const lenderProductIds = lenderProducts.map((product: any) => product.id);

    // Step 3: Build where condition for city availability
    const cityAvailabilityWhere: any = {
      lender_product_id: {
        [Op.in]: lenderProductIds,
      },
      is_active: true,
    };

    // If country_id is provided, filter by country
    if (countryId) {
      cityAvailabilityWhere.country_id = countryId;
    }

    // Step 4: Find all distinct cities from LenderProductCityAvailability
    const availabilities = await findAllLenderProductCityAvailability({
      where: cityAvailabilityWhere,
      attributes: ["city_id"],
      group: ["city_id"],
      raw: true,
    });

    if (availabilities.length === 0) {
      return [];
    }

    // Step 5: Extract unique city IDs
    const cityIds = availabilities.map((avail: any) => avail.city_id);

    // Step 6: Check which cities have down payment rules configured
    const downPaymentRules = await findAllDownPaymentRule({
      where: {
        lender_product_id: {
          [Op.in]: lenderProductIds,
        },
        city_id: {
          [Op.in]: cityIds,
        },
        is_active: true,
        deleted_at: null,
      },
      attributes: ["city_id"],
      group: ["city_id"],
      raw: true,
    });

    if (downPaymentRules.length === 0) {
      return [];
    }

    // Step 7: Extract city IDs that have down payment rules
    const citiesWithRules = downPaymentRules.map((rule: any) => rule.city_id);

    // Step 8: Get city details only for cities with down payment rules
    const cityWhere: any = {
      id: {
        [Op.in]: citiesWithRules,
      },
      deleted_at: null,
      is_active: true,
    };

    // If country_id is provided, filter by country
    if (countryId) {
      cityWhere.country_id = countryId;
    }

    const cities = await findAllCity({
      attributes: ["id", "country_id", "name", "is_active", "created_at"],
      where: cityWhere,
      order: [["name", "ASC"]],
    });

    // Format response
    const formattedCities = cities.map((city: any) => ({
      ...city.toJSON(),
      name_length: city.name ? city.name.length : null,
    }));

    return formattedCities;
  } catch (error) {
    throw error;
  }
};
