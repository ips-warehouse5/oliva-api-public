import { Request, Response } from "express";
import generalResponse from "../../helpers/generalResponse";
import { insertAreaMetric, updateAreaMetric, getAreaMetricById, getAllAreaMetrics, deleteAreaMetric } from "@/services/admin/areaMetricService";
import { db } from "@/models";
import { UnitType } from "@/enums/unit-type.enum";

export const getUnitTypeListController = async (req: Request, res: Response) => {
    const unitTypeList = Object.entries(UnitType).map(([key, value]) => ({
        id: key,
        label: value,
    }));
    return generalResponse(
        res,
        unitTypeList,
        "UnitType list fetched successfully",
        "success",
        200
    );

}

export const deleteAreaMetricController = async (req: Request, res: Response) => {
    try {
        const transaction = await db.sequelize.transaction();
        await deleteAreaMetric(req.params.areaMetricId, transaction);
        await transaction.commit();
        return generalResponse(
            res,
            null,
            "AreaMetric deleted successfully",
            "success",
            200
        );
    } catch (error) {
        console.error("Error in deleteAreaMetric controller:", error);
        return generalResponse(
            res,
            null,
            error.message || "An error occurred while deleting the area",
            "error",
            error.statusCode || 500
        );
    }
}

export const getAreaMetricByIdController = async (req: Request, res: Response) => {
    try {
        const transaction = await db.sequelize.transaction();
        const areaMetric = await getAreaMetricById(req.params.areaMetricId, transaction);
        await transaction.commit();
        return generalResponse(
            res,
            areaMetric,
            "AreaMetric fetched successfully",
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

export const getAreaMetricListController = async (req: Request, res: Response) => {
    try {
        const transaction = await db.sequelize.transaction();

        const page = parseInt((req.query.page || req.query['page ']) as string) || 1;
        const limit = parseInt((req.query.limit || req.query['limit ']) as string) || 12;
        const search = (req.query.search || req.query['search ']) as string;
        const area_id = (req.query.area_id || req.query['area_id ']) as string;
        const sortBy = (req.query.sortBy || req.query['sortBy ']) as string;
        const sortOrder = (req.query.sortOrder || req.query['sortOrder ']) as string;

        const result = await getAllAreaMetrics(transaction, page, limit, search, area_id, sortBy, sortOrder);
        await transaction.commit();
        return generalResponse(
            res,
            result,
            "AreaMetrics fetched successfully",
            "success",
            200
        );
    } catch (error) {
        console.error("Error in getAreaMetricList controller:", error);
        return generalResponse(
            res,
            null,
            error.message || "An error occurred while fetching the area metrics",
            "error",
            error.statusCode || 500
        );
    }
}

export const createAreaMetricController = async (req: Request, res: Response) => {
    try {
        const transaction = await db.sequelize.transaction();
        console.log("req.body", req.body)
        const { area_id, unit_type, avg_sell_price, avg_rent_price, avg_occupancy } = req.body;

        const result = await insertAreaMetric({
            area_id,
            unit_type,
            avg_sell_price,
            avg_rent_price,
            avg_occupancy
        }, transaction);

        await transaction.commit();

        return generalResponse(
            res,
            result,
            "AreaMetric created successfully",
            "success",
            200
        );
    } catch (error: any) {
        console.error("Error in createAreaMetric controller:", error);
        return generalResponse(
            res,
            null,
            error.message || "An error occurred while creating the area metric",
            "error",
            error.statusCode || 500
        );
    }
};

export const updateAreaMetricDetailsController = async (req: Request, res: Response) => {
    try {
        const transaction = await db.sequelize.transaction();
        const { areaMetricId } = req.params;
        const { unit_type, avg_sell_price, avg_rent_price, avg_occupancy } = req.body;
        const result = await updateAreaMetric({
            areaMetricId,
            unit_type,
            avg_sell_price,
            avg_rent_price,
            avg_occupancy
        }, transaction);

        await transaction.commit();

        return generalResponse(
            res,
            result,
            "AreaMetric updated successfully",
            "success",
            200
        );
    } catch (error: any) {
        console.error("Error in updateAreaMetricDetails controller:", error);
        return generalResponse(
            res,
            null,
            error.message || "An error occurred while updating the area metric",
            "error",
            error.statusCode || 500
        );
    }
};
