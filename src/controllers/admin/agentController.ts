import { Request, Response } from "express";
import generalResponse from "../../helpers/generalResponse";
import { createAgent, updateAgentDetails, getAgentById, getAllAgents, deleteAgent } from "@/services/admin/agentService";
import { db } from "@/models";


export const deleteAgentController = async (req: Request, res: Response) => {
    try {
        const transaction = await db.sequelize.transaction();
        const agent = await deleteAgent(req.params.agentId, transaction);
        await transaction.commit();
        return generalResponse(
            res,
            null,
            "Agent deleted successfully",
            "success",
            200
        );
    } catch (error) {
        console.error("Error in deleteAgent controller:", error);
        return generalResponse(
            res,
            null,
            error.message || "An error occurred while deleting the agent",
            "error",
            error.statusCode || 500
        );
    }
}

export const getAgentByIdController = async (req: Request, res: Response) => {
    try {
        const transaction = await db.sequelize.transaction();
        const agent = await getAgentById(req.params.agentId, transaction);
        await transaction.commit();
        return generalResponse(
            res,
            agent,
            "Agent fetched successfully",
            "success",
            200
        );
    } catch (error) {
        console.error("Error in getAgentById controller:", error);
        return generalResponse(
            res,
            null,
            error.message || "An error occurred while fetching the agent",
            "error",
            error.statusCode || 500
        );
    }
}

export const getAllAgentsController = async (req: Request, res: Response) => {
    try {
        const transaction = await db.sequelize.transaction();

        const page = parseInt((req.query.page || req.query['page ']) as string) || 1;
        const limit = parseInt((req.query.limit || req.query['limit ']) as string) || 12;
        const search = (req.query.search || req.query['search ']) as string;

        const result = await getAllAgents(transaction, page, limit, search);
        await transaction.commit();
        return generalResponse(
            res,
            result,
            "Agents fetched successfully",
            "success",
            200
        );
    } catch (error) {

    }
}

export const createAgentController = async (req: Request, res: Response) => {
    try {
        const transaction = await db.sequelize.transaction();
        const profilePictureFile = (req as any).file;
        const result = await createAgent(req.user.id, req.body, transaction, profilePictureFile);
        await transaction.commit();

        return generalResponse(
            res,
            result,
            "Agent created successfully",
            "success",
            200
        );
    } catch (error: any) {
        console.error("Error in createAgent controller:", error);
        return generalResponse(
            res,
            null,
            error.message || "An error occurred while creating the agent",
            "error",
            error.statusCode || 500
        );
    }
};

export const updateAgentController = async (req: Request, res: Response) => {
    try {
        const transaction = await db.sequelize.transaction();
        const profilePictureFile = (req as any).file;
        const agent_id = req.params.agentId;
        req.body.agent_id = agent_id;

        const result = await updateAgentDetails(req.user.id, req.body, transaction, profilePictureFile);
        await transaction.commit();

        return generalResponse(
            res,
            result,
            "Agent updated successfully",
            "success",
            200
        );
    } catch (error: any) {
        console.error("Error in updateAgent controller:", error);
        return generalResponse(
            res,
            null,
            error.message || "An error occurred while updating the agent",
            "error",
            error.statusCode || 500
        );
    }
};
