import { Request, Response } from "express";
import generalResponse from "../../helpers/generalResponse";
import { insertArea, updateArea, getAreaById, getAllAreas, deleteArea } from "@/services/admin/areaService";
import { db } from "@/models";


export const deleteAreaDetailsController = async (req: Request, res: Response) => {
    try {
        const transaction = await db.sequelize.transaction();
        const area = await deleteArea(req.params.areaId, transaction);
        await transaction.commit();
        return generalResponse(
            res,
            null,
            "Area deleted successfully",
            "success",
            200
        );
    } catch (error) {
        console.error("Error in deleteAreaDetails controller:", error);
        return generalResponse(
            res,
            null,
            error.message || "An error occurred while deleting the area",
            "error",
            error.statusCode || 500
        );
    }
}

export const getAreaByIdController = async (req: Request, res: Response) => {
    try {
        const transaction = await db.sequelize.transaction();
        const area = await getAreaById(req.params.areaId, transaction);
        await transaction.commit();
        return generalResponse(
            res,
            area,
            "Area fetched successfully",
            "success",
            200
        );
    } catch (error) {
        console.error("Error in getAreaById controller:", error);
        return generalResponse(
            res,
            null,
            error.message || "An error occurred while fetching the area",
            "error",
            error.statusCode || 500
        );
    }
}

export const getAreaListController = async (req: Request, res: Response) => {
    try {
        const transaction = await db.sequelize.transaction();

        const page = parseInt((req.query.page || req.query['page ']) as string) || 1;
        const limit = parseInt((req.query.limit || req.query['limit ']) as string) || 12;
        const search = (req.query.search || req.query['search ']) as string;

        const result = await getAllAreas(transaction, page, limit, search);
        await transaction.commit();
        return generalResponse(
            res,
            result,
            "Areas fetched successfully",
            "success",
            200
        );
    } catch (error) {
        return generalResponse(
            res,
            null,
            error.message || "An error occurred while fetching the areas",
            "error",
            error.statusCode || 500
        );
    }
}

export const createArea = async (req: Request, res: Response) => {
    try {
        const transaction = await db.sequelize.transaction();
        console.log("req.body", req.body)
        const { name, code, description, latitude, longitude, avg_sell_price, avg_sell_price_status, avg_rent_price, avg_rent_price_status, avg_vacancy, avg_vacancy_status } = req.body;

        const result = await insertArea({
            name,
            code,
            description,
            latitude,
            longitude,
            avg_sell_price,
            avg_sell_price_status,
            avg_rent_price,
            avg_rent_price_status,
            avg_vacancy,
            avg_vacancy_status
        }, transaction);

        await transaction.commit();

        return generalResponse(
            res,
            result,
            "Area created successfully",
            "success",
            200
        );
    } catch (error: any) {
        console.error("Error in createArea controller:", error);
        return generalResponse(
            res,
            null,
            error.message || "An error occurred while creating the area",
            "error",
            error.statusCode || 500
        );
    }
};

export const updateAreaDetails = async (req: Request, res: Response) => {
    try {
        const transaction = await db.sequelize.transaction();
        const { areaId } = req.params;
        const { name, code, description, latitude, longitude, avg_sell_price, avg_sell_price_status, avg_rent_price, avg_rent_price_status, avg_vacancy, avg_vacancy_status } = req.body;
        const result = await updateArea({
            areaId,
            name,
            code,
            description,
            latitude,
            longitude,
            avg_sell_price,
            avg_sell_price_status,
            avg_rent_price,
            avg_rent_price_status,
            avg_vacancy,
            avg_vacancy_status
        }, transaction);

        await transaction.commit();

        return generalResponse(
            res,
            result,
            "Area updated successfully",
            "success",
            200
        );
    } catch (error: any) {
        console.error("Error in updateAreaDetails controller:", error);
        return generalResponse(
            res,
            null,
            error.message || "An error occurred while updating the area",
            "error",
            error.statusCode || 500
        );
    }
};
