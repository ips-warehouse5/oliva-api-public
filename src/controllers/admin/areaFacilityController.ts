import { Request, Response } from "express";
import generalResponse from "../../helpers/generalResponse";
import { insertAreaFacility, updateAreaFacilityDetails, getAreaFacilityById, getAllAreaFacilities, deleteAreaFacility } from "@/services/admin/areaFacilityService";
import { db } from "@/models";


export const deleteAreaFacilityController = async (req: Request, res: Response) => {
    try {
        const transaction = await db.sequelize.transaction();
        await deleteAreaFacility(req.params.areaFacilityId, transaction);
        await transaction.commit();
        return generalResponse(
            res,
            null,
            "AreaFacility deleted successfully",
            "success",
            200
        );
    } catch (error) {
        console.error("Error in deleteAreaFacility controller:", error);
        return generalResponse(
            res,
            null,
            error.message || "An error occurred while deleting the area facility",
            "error",
            error.statusCode || 500
        );
    }
}

export const getAreaFacilityByIdController = async (req: Request, res: Response) => {
    try {
        const transaction = await db.sequelize.transaction();
        const areaFacility = await getAreaFacilityById(req.params.areaFacilityId, transaction);
        await transaction.commit();
        return generalResponse(
            res,
            areaFacility,
            "AreaFacility fetched successfully",
            "success",
            200
        );
    } catch (error) {
        console.error("Error in getAreaFacilityById controller:", error);
        return generalResponse(
            res,
            null,
            error.message || "An error occurred while fetching the area facility",
            "error",
            error.statusCode || 500
        );
    }
}

export const getAllAreaFacilitiesController = async (req: Request, res: Response) => {
    try {
        const transaction = await db.sequelize.transaction();

        const page = parseInt((req.query.page || req.query['page ']) as string) || 1;
        const limit = parseInt((req.query.limit || req.query['limit ']) as string) || 12;
        const search = (req.query.search || req.query['search ']) as string;
        const area_id = (req.query.area_id || req.query['area_id ']) as string;
        const sortBy = (req.query.sortBy || req.query['sortBy ']) as string;
        const sortOrder = (req.query.sortOrder || req.query['sortOrder ']) as string;

        const result = await getAllAreaFacilities(transaction, page, limit, search, area_id, sortBy, sortOrder);
        await transaction.commit();
        return generalResponse(
            res,
            result,
            "AreaFacilities fetched successfully",
            "success",
            200
        );
    } catch (error) {

    }
}

export const createAreaFacilityController = async (req: Request, res: Response) => {
    try {
        const transaction = await db.sequelize.transaction();
        const { area_id, name, category, description, distance_km } = req.body;

        const photoUrl = (req as any).file;

        const result = await insertAreaFacility({
            area_id,
            category,
            name,
            description,
            distance_km,
            photo_url: photoUrl,
            userId: req.user.id
        }, transaction);

        await transaction.commit();

        return generalResponse(
            res,
            result,
            "AreaFacility created successfully",
            "success",
            200
        );
    } catch (error: any) {
        console.error("Error in createAreaFacility controller:", error);
        return generalResponse(
            res,
            null,
            error.message || "An error occurred while creating the area facility",
            "error",
            error.statusCode || 500
        );
    }
};

export const updateAreaFacilityController = async (req: Request, res: Response) => {
    try {
        const transaction = await db.sequelize.transaction();
        console.log("req.body", req.body)
        const { name, category, description, distance_km } = req.body;
        const areaFacilityId = req.params.areaFacilityId;
        const photoUrl = (req as any).file;


        const result = await updateAreaFacilityDetails({
            areaFacilityId,
            name,
            category,
            description,
            distance_km,
            photo_url: photoUrl,
            userId: req.user.id
        }, transaction);

        await transaction.commit();

        return generalResponse(
            res,
            result,
            "AreaFacility updated successfully",
            "success",
            200
        );
    } catch (error: any) {
        console.error("Error in updateAreaFacility controller:", error);
        return generalResponse(
            res,
            null,
            error.message || "An error occurred while updating the area facility",
            "error",
            error.statusCode || 500
        );
    }
};
