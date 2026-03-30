import { db } from "../models";
const { Inventory } = db;

const findTopInventory = (limit: number, options?: any) =>
  Inventory.findAll({
    limit,
    order: [["updated_at", "DESC"]],
    include: [
      {
        model: db.Listing,
        as: "listing",
        required: true,
        include: [
          {
            model: db.ListingFinancials,
            as: "financials",
            required: false,
          },
          {
            model: db.ResaleListingDetails,
            as: "resaleDetails",
            required: false,
            include: [
              {
                model: db.Country,
                as: "countryDetails",
                attributes: ["name"],
                required: false
              },
              {
                model: db.City,
                as: "cityDetails",
                attributes: ["name"],
                required: false
              }
            ]
          },
          {
            model: db.OffPlanProjectDetails,
            as: "offplanProject",
            required: false,
            include: [
              {
                model: db.Country,
                as: "countryDetails",
                attributes: ["name"],
                required: false
              },
              {
                model: db.City,
                as: "cityDetails",
                attributes: ["name"],
                required: false
              }
            ]
          },
          {
            model: db.OffPlanUnits,
            as: "units",
            required: false,
          },
          {
            model: db.OffPlanTimeline,
            as: "timeline",
            required: false,
          },
        ]
      }
    ],
    ...(options || {}),
  });

const findAllInventory = (options?: any) =>
  Inventory.findAll({
    order: [["updated_at", "DESC"]],
    ...(options || {}),
  });

const findInventoryByFilters = (filters: any, options?: any) =>
  Inventory.findAll({
    where: filters,
    order: [["updated_at", "DESC"]],
    ...(options || {}),
  });

const findInventoryById = (id: string, options?: any) =>
  Inventory.findByPk(id, { ...(options || {}) });

const createInventory = (data: any, options?: any) =>
  Inventory.create({ ...(data || {}) }, { ...(options || {}) });

const bulkCreateInventory = (data: any[], otherArgs?: any) => {
  return Inventory.bulkCreate(data, {
    ...(otherArgs ? { ...otherArgs } : {}),
  });
};

const updateInventory = (data: any, args: any) =>
  Inventory.update(data, { ...(args || {}) });

const findTopListingsDirect = (limit: number, options?: any) =>
  db.Listing.findAll({
    limit,
    where: { status: "published" },
    order: [["updated_at", "DESC"]],
    include: [
      {
        model: db.ListingFinancials,
        as: "financials",
        required: false,
      },
      {
        model: db.ResaleListingDetails,
        as: "resaleDetails",
        required: false,
        include: [
          {
            model: db.Country,
            as: "countryDetails",
            attributes: ["name"],
            required: false
          },
          {
            model: db.City,
            as: "cityDetails",
            attributes: ["name"],
            required: false
          }
        ]
      },
      {
        model: db.OffPlanProjectDetails,
        as: "offplanProject",
        required: false,
        include: [
          {
            model: db.Country,
            as: "countryDetails",
            attributes: ["name"],
            required: false
          },
          {
            model: db.City,
            as: "cityDetails",
            attributes: ["name"],
            required: false
          }
        ]
      },
      {
        model: db.OffPlanUnits,
        as: "units",
        required: false,
      },
      {
        model: db.OffPlanTimeline,
        as: "timeline",
        required: false,
      },
    ],
    ...(options || {}),
  });

const deleteInventory = (args: any) => Inventory.destroy({ ...(args || {}) });

export {
  findAllInventory,
  findTopInventory,
  findInventoryByFilters,
  findInventoryById,
  createInventory,
  bulkCreateInventory,
  updateInventory,
  deleteInventory,
  findTopListingsDirect,
};
