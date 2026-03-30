import {
  findOneCountry,
  findAllCountry,
  createCountry,
  updateCountry,
  CountryFindAndCountAll,
} from "../repositories/CountriesRepository";
import { findAllLenderProducts } from "../repositories/LenderProductsRepository";
import { Op } from "sequelize";
import { findAllLenderProductCityAvailability } from "@/repositories/LenderProductCityAvailabilityRepository";
import { findAllDownPaymentRule } from "@/repositories/DownPaymentRepository";

export const createCountryService = async (data: {
  name: string;
  iso_code: string;
  flag_url?: string | null;
  is_active?: boolean;
}) => {
  try {
    console.log("data", data);

    const existing = await findOneCountry({
      where: { iso_code: data.iso_code, deleted_at: null },
    });
    if (existing) {
      throw new Error(
        `Country with ISO code '${data.iso_code}' already exists`
      );
    }
    console.log("existing", existing);

    const country = await createCountry({
      name: data.name,
      iso_code: data.iso_code,
      flag_url: data.flag_url ?? null,
      is_active: data.is_active ?? true,
    });
    console.log("country", country);

    return country;
  } catch (error) {
    // LOG EVERYTHING – don’t swallow the cause
    console.error("[createCountryService] failed:", {
      name: error?.name,
      message: error?.message,
      errors: error?.errors,
      stack: error?.stack,
      sql: error?.sql, // Sequelize attaches SQL for some errors
      fields: error?.fields,
    });
    throw error;
  }
};

export const getAllCountriesService = async ({
  // page = 1,
  // limit = 12,
  is_active,
}: {
  page?: number;
  limit?: number;
  is_active?: boolean;
}) => {
  try {
    const whereCondition: any = {
      deleted_at: null,
    };

    if (typeof is_active !== "undefined") {
      whereCondition.is_active = is_active;
    }

    // const offset = (page - 1) * limit;

    const { count, rows } = await CountryFindAndCountAll({
      where: whereCondition,
      attributes: [
        "id",
        "name",
        "iso_code",
        "flag_url",
        "is_active",
        "created_at",
      ],
      order: [["name", "ASC"]],
      // limit,
      // offset,
    });

    // const totalPages = Math.ceil(count / limit);

    // Optional: add a small derived field (remove if not needed)
    const formattedCountries = rows.map((country: any) => {
      return {
        ...country.toJSON(),
        iso_length: country.iso_code ? country.iso_code.length : null,
      };
    });

    return formattedCountries;
    // return {
    //   countries: formattedCountries,
    //   pagination: {
    //     currentPage: page,
    //     totalPage: totalPages,
    //     totalRecords: count,
    //   },
    // };
  } catch (error) {
    throw error;
  }
};

export const getCountryByIdService = async (id: string) => {
  try {
    const country = await findOneCountry({
      attributes: [
        "id",
        "name",
        "iso_code",
        "flag_url",
        "is_active",
        "created_at",
      ],
      where: { id, deleted_at: null },
    });
    if (!country) {
      throw new Error("Country not found");
    }
    return country;
  } catch (error) {
    throw error;
  }
};

export const updateCountryService = async (
  id: string,
  data: {
    name?: string;
    iso_code?: string;
    flag_url?: string | null;
    is_active?: boolean;
  }
) => {
  try {
    const existing = await findOneCountry({ where: { id, deleted_at: null } });
    if (!existing) {
      throw new Error("Country not found");
    }

    if (data.iso_code && data.iso_code !== existing.iso_code) {
      const codeExists = await findOneCountry({
        where: { iso_code: data.iso_code, deleted_at: null },
      });
      if (codeExists) {
        throw new Error(
          `Country with ISO code '${data.iso_code}' already exists`
        );
      }
    }

    await updateCountry(
      {
        name: data.name,
        iso_code: data.iso_code,
        flag_url: data.flag_url,
        is_active: data.is_active,
        updated_at: new Date(),
      },
      { where: { id } }
    );

    return await findOneCountry({ where: { id } });
  } catch (error) {
    throw error;
  }
};

export const deleteCountryService = async (id: string) => {
  try {
    const existing = await findOneCountry({ where: { id, deleted_at: null } });
    if (!existing) {
      throw new Error("Country not found");
    }

    await updateCountry({ deleted_at: new Date() }, { where: { id } });

    return { message: "Country deleted successfully" };
  } catch (error) {
    throw error;
  }
};

export const getCountriesByFinancingTypeService = async (
  financingTypeId: string
) => {
  try {
    // Step 1: Find all lender products with the given financing_type_id
    const lenderProducts = await findAllLenderProducts({
      where: {
        financing_type_id: financingTypeId,
        deleted_at: null,
        is_active: true,
      },
      attributes: ["id", "financing_type_id"],
    });

    if (lenderProducts.length === 0) {
      return [];
    }

    // Step 2: Extract lender product IDs
    const lenderFinanceIds = lenderProducts.map(
      (product: any) => product.financing_type_id
    );
    const lenderProductIds = lenderProducts.map((product: any) => product.id);

    // Step 3: Find all distinct countries from LenderProductCityAvailability
    const availabilities = await findAllLenderProductCityAvailability({
      where: {
        lender_product_id: {
          [Op.in]: lenderProductIds,
        },
        is_active: true,
      },
      attributes: ["country_id"],
      group: ["country_id"],
      raw: true,
    });

    if (availabilities.length === 0) {
      return [];
    }

    // Step 4: Extract unique country IDs
    const countryIds = availabilities.map((avail: any) => avail.country_id);

    // Step 5: Check which countries have down payment rules configured
    const downPaymentRules = await findAllDownPaymentRule({
      where: {
        financing_type_id: {
          [Op.in]: lenderFinanceIds,
        },
        country_id: {
          [Op.in]: countryIds,
        },
        is_active: true,
        deleted_at: null,
      },
      attributes: ["country_id"],
      group: ["country_id"],
      raw: true,
    });

    if (downPaymentRules.length === 0) {
      return [];
    }

    // Step 6: Extract country IDs that have down payment rules
    const countriesWithRules = downPaymentRules.map(
      (rule: any) => rule.country_id
    );

    // Step 7: Get country details only for countries with down payment rules
    const countries = await findAllCountry({
      attributes: [
        "id",
        "name",
        "iso_code",
        "flag_url",
        "is_active",
        "created_at",
      ],
      where: {
        id: {
          [Op.in]: countriesWithRules,
        },
        deleted_at: null,
        is_active: true,
      },
      order: [["name", "ASC"]],
    });

    // Format response to match existing response format
    const formattedCountries = countries.map((country: any) => ({
      ...country.toJSON(),
      iso_length: country.iso_code ? country.iso_code.length : null,
    }));

    return formattedCountries;
  } catch (error) {
    throw error;
  }
};
