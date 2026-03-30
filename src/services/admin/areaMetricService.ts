import AreaMetricRepository from "../../repositories/AreaMetricRepository";
import AreaRepository from "../../repositories/AreaRepository";

import { createError } from "../../helpers/common";
import { Transaction } from "sequelize";
import { Op } from "sequelize";

export const deleteAreaMetric = async (areaMetricId: string, transaction: Transaction) => {
    try {
        const areaMetric = await AreaMetricRepository.findOne({
            where: {
                id: areaMetricId,
                deleted_at: null,
            },
            transaction,
        });
        console.log("areaMetric", areaMetric)
        if (!areaMetric) {
            throw createError(
                "AreaMetric not found",
                "AREAMETRIC_NOT_FOUND",
                404
            );
        }
        await AreaMetricRepository.update({ deleted_at: new Date() }, { where: { id: areaMetricId }, transaction });
        return true;
    } catch (error) {
        console.error("Error in deleteAreaMetric service:", error);
        throw error;
    }
}

export const getAreaMetricById = async (areaMetricId: string, transaction: Transaction) => {
    try {
        const areaMetric = await AreaMetricRepository.findOne({
            where: {
                id: areaMetricId,
                deleted_at: null,
            },
            transaction,
        });

        if (!areaMetric) return null;
        const data = areaMetric.get({ plain: true });
        return {
            ...data,
        };
    } catch (error) {
        console.error("Error in getAreaById service:", error);
        throw error;
    }
}

export const getAllAreaMetrics = async (transaction: Transaction, page: number = 1, limit: number = 12, search: string, area_id: string, sortBy: string, sortOrder: string) => {
    try {
        const result = await AreaMetricRepository.getAreaMetricsRecordsWithPagination(transaction, page, limit, search, area_id, sortBy, sortOrder);
        const { rows: areaMetrics, count } = result;

        const totalPages = Math.ceil(count / limit);
        const hasNextPage = page < totalPages;
        const hasPrevPage = page > 1;

        return {
            areaMetrics,
            pagination: {
                current_page: page,
                per_page: limit,
                total_items: count,
                total_pages: totalPages,
                has_next_page: hasNextPage,
                has_prev_page: hasPrevPage
            }
        };
    } catch (error) {
        console.error("Error in getAllAreas service:", error);
        throw error;
    }
};


export const updateAreaMetric = async (
    requestBody: {
        areaMetricId: string;
        unit_type: string;
        avg_sell_price?: string;
        avg_rent_price?: string;
        avg_occupancy?: string;
    },
    transaction: Transaction
) => {
    try {
        const { areaMetricId, unit_type, avg_sell_price, avg_rent_price, avg_occupancy } = requestBody;

        // Validate input data
        if (!areaMetricId) {
            throw createError(
                "Area Metric ID is required",
                "MISSING_FIELDS",
                400
            );
        }

        if (!unit_type) {
            throw createError(
                "Unit Type is required",
                "MISSING_FIELDS",
                400
            );
        }

        const areaDetails = await AreaMetricRepository.findOne({
            where: {
                id: areaMetricId,
                deleted_at: null,
            },
            transaction,
        });

        if (!areaDetails) {
            throw createError(
                "Area metric not found",
                "AREA_METRIC_NOT_FOUND",
                404
            );
        }

        await AreaMetricRepository.update(
            {
                unit_type: unit_type,
                avg_sell_price: avg_sell_price ? parseFloat(avg_sell_price) : 0,
                avg_rent_price: avg_rent_price ? parseFloat(avg_rent_price) : 0,
                avg_occupancy: avg_occupancy ? parseFloat(avg_occupancy) : 0,
            },
            {
                where: { id: areaMetricId },
                transaction,
            }
        );


        return {
            areaMetric: {
                id: areaMetricId

            },
            message: "Area Metric updated successfully.",
        };
    } catch (error) {
        console.error("Error in updateAreaMetric service:", error);
        throw error;
    }
};

export const insertAreaMetric = async (
    requestBody: {
        area_id: string;
        unit_type: string;
        avg_sell_price?: string;
        avg_rent_price?: string;
        avg_occupancy?: string;
    },
    transaction: Transaction
) => {
    try {
        const { area_id, unit_type, avg_sell_price, avg_rent_price, avg_occupancy } = requestBody;

        // Validate input data
        if (!area_id) {
            throw createError(
                "Area ID is required",
                "MISSING_FIELDS",
                400
            );
        }

        if (!unit_type) {
            throw createError(
                "Unit Type is required",
                "MISSING_FIELDS",
                400
            );
        }

        const areaDetails = await AreaRepository.findOne({
            where: {
                id: area_id,
                deleted_at: null,
            },
            transaction,
        });

        if (!areaDetails) {
            throw createError(
                "Area details not found",
                "AREA_DETAILS_NOT_FOUND",
                404
            );
        }

        const newAreaMetric = await AreaMetricRepository.create(
            {
                area_id: area_id,
                unit_type: unit_type,
                avg_sell_price: avg_sell_price ? parseFloat(avg_sell_price) : 0,
                avg_rent_price: avg_rent_price ? parseFloat(avg_rent_price) : 0,
                avg_occupancy: avg_occupancy ? parseFloat(avg_occupancy) : 0,
            },
            transaction
        );

        // Access the actual data values instead of the shadowed properties
        const areaMetricId = newAreaMetric.dataValues?.id || newAreaMetric.getDataValue("id");

        if (!newAreaMetric || !areaMetricId) {
            throw createError(
                "Failed to create Area Metric account",
                "AREA_METRIC_CREATION_FAILED",
                500
            );
        }

        return {
            areaMetric: {
                id: areaMetricId,
                unit_type: newAreaMetric.dataValues?.unit_type || newAreaMetric.getDataValue("unit_type"),
                avg_sell_price: newAreaMetric.dataValues?.avg_sell_price || newAreaMetric.getDataValue("avg_sell_price"),
                avg_rent_price: newAreaMetric.dataValues?.avg_rent_price || newAreaMetric.getDataValue("avg_rent_price"),
                avg_occupancy: newAreaMetric.dataValues?.avg_occupancy || newAreaMetric.getDataValue("avg_occupancy"),
                created_at: newAreaMetric.dataValues?.created_at || newAreaMetric.getDataValue("created_at"),
                updated_at: newAreaMetric.dataValues?.updated_at || newAreaMetric.getDataValue("updated_at"),
            },
            message: "Area Metric created successfully.",
        };

    } catch (error) {
        console.log("error", error);
        console.error("Error in insertAreaMetric service:", error);
        throw error;
    }
};

