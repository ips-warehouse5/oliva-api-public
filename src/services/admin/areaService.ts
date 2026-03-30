import AreaRepository from "../../repositories/AreaRepository";

import { createError } from "../../helpers/common";
import { Transaction } from "sequelize";
import { Op } from "sequelize";

export const deleteArea = async (areaId: string, transaction: Transaction) => {
    try {
        const area = await AreaRepository.findOne({
            where: {
                id: areaId,
                deleted_at: null,
            },
            transaction,
        });
        console.log("area", area)
        if (!area) {
            throw createError(
                "Area not found",
                "AREA_NOT_FOUND",
                404
            );
        }
        await AreaRepository.update({ deleted_at: new Date() }, { where: { id: areaId }, transaction });
        return true;
    } catch (error) {
        console.error("Error in deleteArea service:", error);
        throw error;
    }
}

export const getAreaById = async (areaId: string, transaction: Transaction) => {
    try {
        const area = await AreaRepository.findOne({
            where: {
                id: areaId,
                deleted_at: null,
            },
            transaction,
        });

        if (!area) return null;
        const data = area.get({ plain: true });
        return {
            ...data,
        };
    } catch (error) {
        console.error("Error in getAreaById service:", error);
        throw error;
    }
}

export const getAllAreas = async (transaction: Transaction, page: number = 1, limit: number = 12, search: string) => {
    try {
        const result = await AreaRepository.getAreasRecordsWithPagination(transaction, page, limit, search);
        const { rows: areas, count } = result;

        const totalPages = Math.ceil(count / limit);
        const hasNextPage = page < totalPages;
        const hasPrevPage = page > 1;

        return {
            areas,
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


export const updateArea = async (
    requestBody: {
        areaId: string;
        name: string;
        code: string;
        description?: string;
        latitude?: string;
        longitude?: string;
        avg_sell_price?: number;
        avg_sell_price_status?: string;
        avg_rent_price?: number;
        avg_rent_price_status?: string;
        avg_vacancy?: number;
        avg_vacancy_status?: string;
    },
    transaction: Transaction
) => {
    try {
        const { areaId, name, code, description, latitude, longitude, avg_sell_price, avg_sell_price_status, avg_rent_price, avg_rent_price_status, avg_vacancy, avg_vacancy_status } = requestBody;

        // Validate input data
        if (!areaId) {
            throw createError(
                "Area ID is required",
                "MISSING_FIELDS",
                400
            );
        }

        if (!name) {
            throw createError(
                "Name is required",
                "MISSING_FIELDS",
                400
            );
        }

        if (!code) {
            throw createError(
                "Code is required",
                "MISSING_FIELDS",
                400
            );
        }

        const areaDetails = await AreaRepository.findOne({
            where: {
                id: areaId,
                deleted_at: null,
            },
            transaction,
        });

        if (!areaDetails) {
            throw createError(
                "Area not found",
                "AREA_NOT_FOUND",
                404
            );
        }

        await AreaRepository.update(
            {
                name,
                code,
                description: requestBody.description,
                latitude: requestBody.latitude,
                longitude: requestBody.longitude,
                avg_sell_price,
                avg_sell_price_status,
                avg_rent_price,
                avg_rent_price_status,
                avg_vacancy,
                avg_vacancy_status,
            },
            {
                where: { id: areaId },
                transaction,
            }
        );


        return {
            area: {
                id: areaId

            },
            message:
                "Area details updated successfully.",
        };
    } catch (error) {
        console.error("Error in updateArea service:", error);
        throw error;
    }
};

export const insertArea = async (
    requestBody: {
        name: string;
        code: string;
        description?: string;
        latitude?: string;
        longitude?: string;
        avg_sell_price?: number;
        avg_sell_price_status?: string;
        avg_rent_price?: number;
        avg_rent_price_status?: string;
        avg_vacancy?: number;
        avg_vacancy_status?: string;
    },
    transaction: Transaction
) => {
    try {
        const { name, code, description, latitude, longitude, avg_sell_price, avg_sell_price_status, avg_rent_price, avg_rent_price_status, avg_vacancy, avg_vacancy_status } = requestBody;

        // Validate input data
        if (!name) {
            throw createError(
                "Name is required",
                "MISSING_FIELDS",
                400
            );
        }

        if (!code) {
            throw createError(
                "Code is required",
                "MISSING_FIELDS",
                400
            );
        }

        const newArea = await AreaRepository.create(
            {
                name,
                code,
                description: description ? description : null,
                latitude: latitude ? latitude : null,
                longitude: longitude ? longitude : null,
                avg_sell_price,
                avg_sell_price_status,
                avg_rent_price,
                avg_rent_price_status,
                avg_vacancy,
                avg_vacancy_status,
            },
            transaction
        );

        // Access the actual data values instead of the shadowed properties
        const areaId = newArea.dataValues?.id || newArea.getDataValue("id");

        if (!newArea || !areaId) {
            throw createError(
                "Failed to create Area account",
                "AREA_CREATION_FAILED",
                500
            );
        }

        return {
            area: {
                id: areaId,
                name: newArea.dataValues?.name || newArea.getDataValue("name"),
                code: newArea.dataValues?.code || newArea.getDataValue("code"),
                description: newArea.dataValues?.description || newArea.getDataValue("description"),
                latitude: newArea.dataValues?.latitude || newArea.getDataValue("latitude"),
                longitude: newArea.dataValues?.longitude || newArea.getDataValue("longitude"),
            },
            message:
                "Area registered successfully.",
        };
    } catch (error) {
        console.log("error", error);
        console.error("Error in insertArea service:", error);
        throw error;
    }
};

