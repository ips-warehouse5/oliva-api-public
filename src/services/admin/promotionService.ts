import PromotionRepository from "../../repositories/PromotionRepository";
import DeveloperRepository from "../../repositories/DeveloperRepository";
import AreaRepository from "../../repositories/AreaRepository";
import { db } from "../../models";
import { createError } from "../../helpers/common";
import { Transaction } from "sequelize";
import { Op } from "sequelize";
const { Developer, Area } = db;

export const deletePromotion = async (promotionId: string, transaction: Transaction) => {
    try {
        const promotion = await PromotionRepository.findOne({
            where: {
                id: promotionId,
                deleted_at: null,
            },
            transaction,
        });
        console.log("promotion", promotion)
        if (!promotion) {
            throw createError(
                "Promotion not found",
                "PROMOTION_NOT_FOUND",
                404
            );
        }
        await PromotionRepository.update({ deleted_at: new Date() }, { where: { id: promotionId }, transaction });
        return true;
    } catch (error) {
        console.error("Error in deletePromotion service:", error);
        throw error;
    }
}

export const getPromotionById = async (promotionId: string, transaction: Transaction) => {
    try {
        const promotion = await PromotionRepository.findOne({
            where: {
                id: promotionId,
                deleted_at: null,
            },
            include: [
                {
                    model: Developer,
                    attributes: ["id", "name"],
                    as: "developer",
                },
                {
                    model: Area,
                    attributes: ["id", "name"],
                    as: "area",
                },
            ],
            transaction,
        });

        if (!promotion) return null;
        const data = promotion.get({ plain: true });
        return {
            ...data,
        };
    } catch (error) {
        console.error("Error in getPromotionById service:", error);
        throw error;
    }
}

export const getAllPromotions = async (transaction: Transaction, page: number = 1, limit: number = 12, search: string, sortBy: string, sortOrder: string) => {
    try {
        const result = await PromotionRepository.getPromotionsRecordsWithPagination(transaction, page, limit, search, sortBy, sortOrder);
        const { rows: promotions, count } = result;

        const totalPages = Math.ceil(count / limit);
        const hasNextPage = page < totalPages;
        const hasPrevPage = page > 1;

        return {
            promotions,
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
        console.error("Error in getAllPromotions service:", error);
        throw error;
    }
};


export const updatePromotion = async (
    requestBody: {
        promotion_id: string;
        name: string;
        code: string;
        developer_id: string;
        area_id: string;
        overview: string;
        value_propositions: string;
        payment_plans: string;
        total_units: string;
        sales_date: string;
        city: string;
        country: string;
    },
    transaction: Transaction
) => {
    try {
        const { promotion_id, name, code, developer_id, area_id, overview, value_propositions, payment_plans, total_units, sales_date, city, country } = requestBody;

        // Validate input data
        if (!promotion_id) {
            throw createError(
                "Promotion ID is required",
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

        const isValidArea = await AreaRepository.findOne({
            where: {
                id: area_id,
                deleted_at: null,
            },
            paranoid: false,
            transaction,
        });

        if (!isValidArea) {
            throw createError(
                "Area details not found",
                "AREA_DETAILS_NOT_FOUND",
                404
            );
        }

        const isValidDeveloper = await DeveloperRepository.findOne({
            where: {
                id: developer_id,
                deleted_at: null,
            },
            paranoid: false,
            transaction,
        });

        if (!isValidDeveloper) {
            throw createError(
                "Developer details not found",
                "DEVELOPER_DETAILS_NOT_FOUND",
                404
            );
        }

        const promotionDetails = await PromotionRepository.findOne({
            where: {
                id: promotion_id,
                deleted_at: null,
            },
            transaction,
        });

        if (!promotionDetails) {
            throw createError(
                "Promotion not found",
                "PROMOTION_NOT_FOUND",
                404
            );
        }

        await PromotionRepository.update(
            {
                name: name,
                code: code,
                developer_id: developer_id,
                area_id: area_id,
                overview: overview,
                value_propositions: value_propositions,
                payment_plans: payment_plans,
                total_units: total_units,
                sales_date: sales_date,
                city: city,
                country: country,
            },
            {
                where: { id: promotion_id },
                transaction,
            }
        );


        return {
            promotion: {
                id: promotion_id

            },
            message: "Promotion updated successfully.",
        };
    } catch (error) {
        console.error("Error in updatePromotion service:", error);
        throw error;
    }
};

export const insertPromotion = async (
    requestBody: {
        name: string;
        code: string;
        developer_id: string;
        area_id: string;
        overview: string;
        value_propositions: string;
        payment_plans: string;
        total_units: string;
        sales_date: string;
        city: string;
        country: string;
    },
    transaction: Transaction
) => {
    try {
        const { name, code, developer_id, area_id, overview, value_propositions, payment_plans, total_units, sales_date, city, country } = requestBody;

        // Validate input data
        if (!name) {
            throw createError(
                "Name is required",
                "MISSING_FIELDS",
                400
            );
        }


        const isValidArea = await AreaRepository.findOne({
            where: {
                id: area_id,
                deleted_at: null,
            },
            transaction,
        });

        if (!isValidArea) {
            throw createError(
                "Area details not found",
                "AREA_DETAILS_NOT_FOUND",
                404
            );
        }

        const newPromotion = await PromotionRepository.create(
            {
                name: name,
                code: code,
                developer_id: developer_id,
                area_id: area_id,
                overview: overview,
                value_propositions: value_propositions,
                payment_plans: payment_plans,
                total_units: total_units,
                sales_date: sales_date,
                city: city,
                country: country,
            },
            transaction
        );

        // Access the actual data values instead of the shadowed properties
        const promotionId = newPromotion.dataValues?.id || newPromotion.getDataValue("id");

        if (!newPromotion || !promotionId) {
            throw createError(
                "Failed to create Promotion account",
                "PROMOTION_CREATION_FAILED",
                500
            );
        }

        return {
            promotion: {
                id: promotionId,
                name: newPromotion.dataValues?.name || newPromotion.getDataValue("name"),
                code: newPromotion.dataValues?.code || newPromotion.getDataValue("code"),
                developer_id: newPromotion.dataValues?.developer_id || newPromotion.getDataValue("developer_id"),
                area_id: newPromotion.dataValues?.area_id || newPromotion.getDataValue("area_id"),
                overview: newPromotion.dataValues?.overview || newPromotion.getDataValue("overview"),
                value_propositions: newPromotion.dataValues?.value_propositions || newPromotion.getDataValue("value_propositions"),
                payment_plans: newPromotion.dataValues?.payment_plans || newPromotion.getDataValue("payment_plans"),
                total_units: newPromotion.dataValues?.total_units || newPromotion.getDataValue("total_units"),
                sales_date: newPromotion.dataValues?.sales_date || newPromotion.getDataValue("sales_date"),
                city: newPromotion.dataValues?.city || newPromotion.getDataValue("city"),
                country: newPromotion.dataValues?.country || newPromotion.getDataValue("country"),
                created_at: newPromotion.dataValues?.created_at || newPromotion.getDataValue("created_at"),
                updated_at: newPromotion.dataValues?.updated_at || newPromotion.getDataValue("updated_at"),
            },
            message: "Promotion created successfully.",
        };

    } catch (error) {
        console.log("error", error);
        console.error("Error in insertPromotion service:", error);
        throw error;
    }
};

