import { Request, Response } from "express";
import generalResponse from "../../helpers/generalResponse";
import { insertPromotion, updatePromotion, getPromotionById, getAllPromotions, deletePromotion } from "@/services/admin/promotionService";
import { db } from "@/models";


export const deletePromotionController = async (req: Request, res: Response) => {
    try {
        const transaction = await db.sequelize.transaction();
        await deletePromotion(req.params.promotionId, transaction);
        await transaction.commit();
        return generalResponse(
            res,
            null,
            "Promotion deleted successfully",
            "success",
            200
        );
    } catch (error) {
        console.error("Error in deletePromotion controller:", error);
        return generalResponse(
            res,
            null,
            error.message || "An error occurred while deleting the area",
            "error",
            error.statusCode || 500
        );
    }
}

export const getPromotionByIdController = async (req: Request, res: Response) => {
    try {
        const transaction = await db.sequelize.transaction();
        const promotion = await getPromotionById(req.params.promotionId, transaction);
        await transaction.commit();
        return generalResponse(
            res,
            promotion,
            "Promotion fetched successfully",
            "success",
            200
        );
    } catch (error) {
        console.error("Error in getPromotionById controller:", error);
        return generalResponse(
            res,
            null,
            error.message || "An error occurred while fetching the promotion",
            "error",
            error.statusCode || 500
        );
    }
}

export const getPromotionListController = async (req: Request, res: Response) => {
    try {
        const transaction = await db.sequelize.transaction();

        const page = parseInt((req.query.page || req.query['page ']) as string) || 1;
        const limit = parseInt((req.query.limit || req.query['limit ']) as string) || 12;
        const search = (req.query.search || req.query['search ']) as string;
        const sortBy = (req.query.sortBy || req.query['sortBy ']) as string;
        const sortOrder = (req.query.sortOrder || req.query['sortOrder ']) as string;

        const result = await getAllPromotions(transaction, page, limit, search, sortBy, sortOrder);
        await transaction.commit();
        return generalResponse(
            res,
            result,
            "Promotions fetched successfully",
            "success",
            200
        );
    } catch (error) {
        console.error("Error in getPromotionList controller:", error);
        return generalResponse(
            res,
            null,
            error.message || "An error occurred while fetching the promotions",
            "error",
            error.statusCode || 500
        );
    }
}

export const createPromotionController = async (req: Request, res: Response) => {
    try {
        const transaction = await db.sequelize.transaction();
        console.log("req.body", req.body)
        const { name, code, overview, developer_id, area_id, value_propositions, payment_plans, city, country, sales_date, total_units } = req.body;

        const result = await insertPromotion({
            name,
            code,
            overview,
            developer_id,
            area_id,
            value_propositions,
            payment_plans,
            city,
            country,
            sales_date,
            total_units

        }, transaction);

        await transaction.commit();

        return generalResponse(
            res,
            result,
            "Promotion created successfully",
            "success",
            200
        );
    } catch (error: any) {
        console.error("Error in createPromotion controller:", error);
        return generalResponse(
            res,
            null,
            error.message || "An error occurred while creating the area metric",
            "error",
            error.statusCode || 500
        );
    }
};

export const updatePromotionDetailsController = async (req: Request, res: Response) => {
    try {
        const transaction = await db.sequelize.transaction();
        const { promotionId } = req.params;
        const { name, code, overview, developer_id, area_id, value_propositions, payment_plans, city, country, sales_date, total_units } = req.body;
        const result = await updatePromotion({
            promotion_id: promotionId,
            name,
            code,
            overview,
            developer_id,
            area_id,
            value_propositions,
            payment_plans,
            city,
            country,
            sales_date,
            total_units
        }, transaction);

        await transaction.commit();

        return generalResponse(
            res,
            result,
            "Promotion updated successfully",
            "success",
            200
        );
    } catch (error: any) {
        console.error("Error in updatePromotionDetails controller:", error);
        return generalResponse(
            res,
            null,
            error.message || "An error occurred while updating the promotion",
            "error",
            error.statusCode || 500
        );
    }
};
