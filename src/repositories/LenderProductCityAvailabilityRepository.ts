import { db } from "../models";

const { LenderProductCityAvailability, LenderProducts, City, Lenders } = db;

const findOneLenderProductCityAvailability = (args: any) => {
  return LenderProductCityAvailability.findOne({
    ...(args ? { ...args } : {}),
  });
};

const findAllLenderProductCityAvailability = (args: any) => {
  return LenderProductCityAvailability.findAll({
    ...(args ? { ...args } : {}),
  });
};

const createLenderProductCityAvailability = (args: any, otherArgs?: any) => {
  return LenderProductCityAvailability.create(
    {
      ...(args ? { ...args } : {}),
    },
    {
      ...(otherArgs ? { ...otherArgs } : {}),
    }
  );
};

const updateLenderProductCityAvailability = (data: any, args: any) => {
  return LenderProductCityAvailability.update(data, {
    ...(args ? { ...args } : {}),
  });
};

const lenderProductCityAvailabilityFindAndCountAll = (data: any) => {
  return LenderProductCityAvailability.findAndCountAll({
    ...(data ? { ...data } : {}),
  });
};

const findActiveLenderProductCityAvailabilities = () => {
  return LenderProductCityAvailability.findAll({
    where: {
      is_active: true,
    },
    include: [
      {
        model: LenderProducts,
        as: "lenderProduct",
        include: [
          {
            model: Lenders,
            as: "lender",
          },
        ],
      },
      {
        model: City,
        as: "city",
      },
    ],
    order: [
      ['created_at', 'DESC'],
    ],
  });
};

const findLenderProductCityAvailabilityById = (id: string) => {
  return LenderProductCityAvailability.findOne({
    where: {
      id: id,
    },
    include: [
      {
        model: LenderProducts,
        as: "lenderProduct",
        include: [
          {
            model: Lenders,
            as: "lender",
          },
        ],
      },
      {
        model: City,
        as: "city",
      },
    ],
  });
};

const findByLenderProductAndCity = (lender_product_id: string, city_id: string) => {
  return LenderProductCityAvailability.findOne({
    where: {
      lender_product_id: lender_product_id,
      city_id: city_id,
    },
  });
};

const findByLenderProduct = (lender_product_id: string) => {
  return LenderProductCityAvailability.findAll({
    where: {
      lender_product_id: lender_product_id,
    },
    include: [
      {
        model: City,
        as: "city",
      },
    ],
    order: [
      [{ model: City, as: "city" }, "name", "ASC"],
    ],
  });
};

const findByCity = (city_id: string) => {
  return LenderProductCityAvailability.findAll({
    where: {
      city_id: city_id,
    },
    include: [
      {
        model: LenderProducts,
        as: "lenderProduct",
        include: [
          {
            model: Lenders,
            as: "lender",
          },
        ],
      },
    ],
    order: [
      [{ model: LenderProducts, as: "lenderProduct" }, "product_code", "ASC"],
    ],
  });
};

const bulkCreateLenderProductCityAvailabilities = (data: any[], otherArgs?: any) => {
  return LenderProductCityAvailability.bulkCreate(data, {
    ...(otherArgs ? { ...otherArgs } : {}),
  });
};

const countActiveLenderProductCityAvailabilities = () => {
  return LenderProductCityAvailability.count({
    where: {
      is_active: true,
    },
  });
};

const deleteLenderProductCityAvailability = (id: string) => {
  return LenderProductCityAvailability.destroy({
    where: { id: id },
  });
};

const bulkDeleteByLenderProduct = (lender_product_id: string) => {
  return LenderProductCityAvailability.destroy({
    where: { lender_product_id: lender_product_id },
  });
};

const bulkDeleteByCity = (city_id: string) => {
  return LenderProductCityAvailability.destroy({
    where: { city_id: city_id },
  });
};

export {
  findOneLenderProductCityAvailability,
  findAllLenderProductCityAvailability,
  createLenderProductCityAvailability,
  updateLenderProductCityAvailability,
  lenderProductCityAvailabilityFindAndCountAll,
  findActiveLenderProductCityAvailabilities,
  findLenderProductCityAvailabilityById,
  findByLenderProductAndCity,
  findByLenderProduct,
  findByCity,
  bulkCreateLenderProductCityAvailabilities,
  countActiveLenderProductCityAvailabilities,
  deleteLenderProductCityAvailability,
  bulkDeleteByLenderProduct,
  bulkDeleteByCity,
};