import Joi from "joi";
import { UnitType } from "@/enums/unit-type.enum";

export const avgOccupancy = Joi.number()
  .precision(2)       // 2 decimal places is enough for %
  .optional()
  .allow(null)
  .empty("")          // allow empty cell from sheet / form
  .messages({
    "number.base": "Average occupancy must be a number",
    "number.max": "Average occupancy must be between 0 and 100"
  });

export const avgSellPrice = Joi.number()
  .precision(2)
  .optional()
  .allow(null)
  .empty("")
  .messages({
    "number.base": "Average sell price must be a number",
  });

export const avgRentPrice = Joi.number()
  .precision(2)
  .optional()
  .allow(null)
  .empty("")
  .messages({
    "number.base": "Average rent price must be a number",
  });

export const unitType = Joi.string().required().messages({
  "string.base": "Unit type must be a string",
  "string.empty": "Unit type cannot be empty",
  "any.required": "Unit type is required",
}).valid(...Object.keys(UnitType));

export const RegisterAreaMetricSchema = Joi.object({
  area_id: Joi.string().trim().min(2).max(100).required().messages({
    "string.base": "Area id must be a string",
    "string.empty": "Area id cannot be empty",
    "any.required": "Area id is required",
  }),
  unit_type: unitType,
  avg_sell_price: avgSellPrice,
  avg_rent_price: avgRentPrice,
  avg_occupancy: avgOccupancy,
});


export const UpdateAreaMetricIdParamSchema = Joi.object({
  areaMetricId: Joi.string().uuid().required(),
});


export const UpdateAreaMetricSchema = Joi.object({
  unit_type: unitType,
  avg_sell_price: avgSellPrice,
  avg_rent_price: avgRentPrice,
  avg_occupancy: avgOccupancy,
});


export const GetAllAreaMetricSchema = Joi.object({
  area_id: Joi.string().trim().min(2).max(100).required().messages({
    "string.base": "Area id must be a string",
    "string.empty": "Area id cannot be empty",
    "any.required": "Area id is required",
  }),
  page: Joi.number().optional().default(1),
  limit: Joi.number().optional().default(12),
  search: Joi.string().optional().allow().empty(""),
  sortBy: Joi.string().optional().allow().empty(""),
  sortOrder: Joi.string().optional().allow().empty(""),
});