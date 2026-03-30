import { db } from "../models";
const { Popularity } = db;

const findTopPopularity = (limit: number, options?: any) =>
  Popularity.findAll({
    limit,
    order: [["score", "DESC"]],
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

const findOnePopularity = (args: any) =>
  Popularity.findOne({ ...(args || {}) });

const findAllPopularity = (args: any) =>
  Popularity.findAll({ ...(args || {}) });

const createPopularity = (data: any, options?: any) =>
  Popularity.create({ ...(data || {}) }, { ...(options || {}) });

const updatePopularity = (data: any, args: any) =>
  Popularity.update(data, { ...(args || {}) });

const deletePopularity = (args: any) => Popularity.destroy({ ...(args || {}) });

export {
  findTopPopularity,
  findOnePopularity,
  findAllPopularity,
  createPopularity,
  updatePopularity,
  deletePopularity,
};
