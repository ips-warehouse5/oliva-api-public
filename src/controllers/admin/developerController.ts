import { Request, Response } from "express";
import generalResponse from "../../helpers/generalResponse";
import { registerDeveloper, updateDeveloperDetails, getDeveloperById, getAllDevelopers, deleteDeveloper } from "@/services/admin/developerService";
import { db } from "@/models";


export const deleteDeveloperController = async (req: Request, res: Response) => {
    try {
        const transaction = await db.sequelize.transaction();
        const developer = await deleteDeveloper(req.params.developerId, transaction);
        await transaction.commit();
        return generalResponse(
            res,
            null,
            "Developer deleted successfully",
            "success",
            200
        );
    } catch (error) {
        console.error("Error in deleteDeveloper controller:", error);
        return generalResponse(
            res,
            null,
            error.message || "An error occurred while deleting the developer",
            "error",
            error.statusCode || 500
        );
    }
}

export const getDeveloperByIdController = async (req: Request, res: Response) => {
    try {
        const transaction = await db.sequelize.transaction();
        const developer = await getDeveloperById(req.params.developerId, transaction);
        await transaction.commit();
        return generalResponse(
            res,
            developer,
            "Developer fetched successfully",
            "success",
            200
        );
    } catch (error) {
        console.error("Error in getDeveloperById controller:", error);
        return generalResponse(
            res,
            null,
            error.message || "An error occurred while fetching the developer",
            "error",
            error.statusCode || 500
        );
    }
}

export const getAllDevelopersController = async (req: Request, res: Response) => {
    try {
        const transaction = await db.sequelize.transaction();

        const page = parseInt((req.query.page || req.query['page ']) as string) || 1;
        const limit = parseInt((req.query.limit || req.query['limit ']) as string) || 12;
        const search = (req.query.search || req.query['search ']) as string;

        const result = await getAllDevelopers(transaction, page, limit, search);
        await transaction.commit();
        return generalResponse(
            res,
            result,
            "Developers fetched successfully",
            "success",
            200
        );
    } catch (error) {

    }
}

export const createDeveloper = async (req: Request, res: Response) => {
    try {
        const transaction = await db.sequelize.transaction();
        console.log("req.body", req.body)
        const { email, name, description, blog_url, website_url, phone_number, agent_url, contact_name } = req.body;

        const profilePictureFile = (req as any).file;


        const result = await registerDeveloper({
            email,
            name,
            description,
            blog_url,
            website_url,
            phone_number,
            agent_url,
            profile_picture: profilePictureFile,
            contact_name,
            userId: req.user.id
        }, transaction);

        await transaction.commit();

        return generalResponse(
            res,
            result,
            "Developer created successfully",
            "success",
            200
        );
    } catch (error: any) {
        console.error("Error in createDeveloper controller:", error);
        return generalResponse(
            res,
            null,
            error.message || "An error occurred while creating the developer",
            "error",
            error.statusCode || 500
        );
    }
};

export const updateDeveloper = async (req: Request, res: Response) => {
    try {
        const transaction = await db.sequelize.transaction();
        console.log("req.body", req.body)
        const { email, name, description, blog_url, website_url, phone_number, agent_url, contact_name } = req.body;

        const profilePictureFile = (req as any).file;


        const result = await updateDeveloperDetails({
            developerId: req.params.developerId,
            email,
            name,
            description,
            blog_url,
            website_url,
            phone_number,
            agent_url,
            contact_name,
            profile_picture: profilePictureFile,
            userId: req.user.id
        }, transaction);

        await transaction.commit();

        return generalResponse(
            res,
            result,
            "Developer created successfully",
            "success",
            200
        );
    } catch (error: any) {
        console.error("Error in createDeveloper controller:", error);
        return generalResponse(
            res,
            null,
            error.message || "An error occurred while creating the developer",
            "error",
            error.statusCode || 500
        );
    }
};
