import { db } from "../models";

const { LenderCityAvailability } = db;

const findOneLenderCityAvailability = (args: any) => {
  return LenderCityAvailability.findOne({
    ...(args ? { ...args } : {}),
  });
};

const findAllLenderCityAvailability = (args: any) => {
  return LenderCityAvailability.findAll({
    ...(args ? { ...args } : {}),
  });
};

const createLenderCityAvailability = (args: any, otherArgs?: any) => {
  return LenderCityAvailability.create(
    {
      ...(args ? { ...args } : {}),
    },
    {
      ...(otherArgs ? { ...otherArgs } : {}),
    }
  );
};

const updateLenderCityAvailability = (data: any, args: any) => {
  return LenderCityAvailability.update(data, {
    ...(args ? { ...args } : {}),
  });
};

const deleteLenderCityAvailability = (args: any) => {
  return LenderCityAvailability.destroy({
    ...(args ? { ...args } : {}),
  });
};

const lenderCityAvailabilityFindAndCountAll = (data: any) => {
  return LenderCityAvailability.findAndCountAll({
    ...(data ? { ...data } : {}),
  });
};

const findLenderCityAvailabilityWithDetails = (lenderId?: string, cityId?: string) => {
  const whereCondition: any = { is_active: true };

  if (lenderId) {
    whereCondition.lender_id = lenderId;
  }

  if (cityId) {
    whereCondition.city_id = cityId;
  }

  return LenderCityAvailability.findAll({
    where: whereCondition,
    include: [
      {
        model: db.Lenders,
        as: "lender",
        attributes: ["id", "name", "logo_asset_url"],
      },
      {
        model: db.City,
        as: "city",
        attributes: ["id", "name"],
        include: [
          {
            model: db.Country,
            as: "country",
            attributes: ["id", "name", "iso_code"],
          },
        ],
      },
    ],
    order: [["created_at", "DESC"]],
  });
};

const findLendersByCityId = (cityId: string) => {
  return LenderCityAvailability.findAll({
    where: {
      city_id: cityId,
      is_active: true,
    },
    include: [
      {
        model: db.Lenders,
        as: "lender",
        attributes: ["id", "name", "logo_asset_url"],
        where: { deleted_at: null },
      },
    ],
  });
};

const findCitiesByLenderId = (lenderId: string) => {
  return LenderCityAvailability.findAll({
    where: {
      lender_id: lenderId,
      is_active: true,
    },
    include: [
      {
        model: db.City,
        as: "city",
        attributes: ["id", "name"],
        where: { deleted_at: null },
        include: [
          {
            model: db.Country,
            as: "country",
            attributes: ["id", "name", "iso_code"],
          },
        ],
      },
    ],
  });
};

const bulkCreateLenderCityAvailability = (data: any[]) => {
  return LenderCityAvailability.bulkCreate(data, {
    ignoreDuplicates: true,
    updateOnDuplicate: ["is_active", "updated_at"],
  });
};

const toggleLenderCityAvailability = (lenderId: string, cityId: string, isActive: boolean) => {
  return LenderCityAvailability.update(
    {
      is_active: isActive,
      updated_at: new Date(),
    },
    {
      where: {
        lender_id: lenderId,
        city_id: cityId,
      },
    }
  );
};

export {
  findOneLenderCityAvailability,
  findAllLenderCityAvailability,
  createLenderCityAvailability,
  updateLenderCityAvailability,
  deleteLenderCityAvailability,
  lenderCityAvailabilityFindAndCountAll,
  findLenderCityAvailabilityWithDetails,
  findLendersByCityId,
  findCitiesByLenderId,
  bulkCreateLenderCityAvailability,
  toggleLenderCityAvailability,
};