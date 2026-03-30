import AgentRepository from "../../repositories/AgentRepository";
import AreaRepository from "../../repositories/AreaRepository";
import DeveloperRepository from "../../repositories/DeveloperRepository";
import PromotionRepository from "../../repositories/PromotionRepository";

import { normalizeArray } from "../../helpers/common";
import { createError } from "../../helpers/common";
import { Transaction } from "sequelize";
import { db } from "../../models";
import envs from "@/utils/envConfig";
const { Agent, Files } = db;
import { createFiles, findOneFiles, updateFiles } from "@/repositories/FilesRepository";
import { Op } from "sequelize";
import { uploadToS3, deleteFromS3, getPublicS3Url } from "@/utils/s3-utils";
import { findAllListing } from "@/repositories/ListingRepository";



export const deleteAgent = async (agentId: string, transaction: Transaction) => {
    try {
        const agent = await AgentRepository.findOne({
            where: {
                id: agentId,
                deleted_at: null,
            },
            transaction,
        });
        console.log("agent", agent)
        if (!agent) {
            throw createError(
                "Agent not found",
                "AGENT_NOT_FOUND",
                404
            );
        }
        await AgentRepository.update({ deleted_at: new Date() }, { where: { id: agentId }, transaction });
        return true;
    } catch (error) {
        console.error("Error in deleteAgent service:", error);
        throw error;
    }
}

export const getAgentById = async (agentId: string, transaction: Transaction) => {
    try {
        const agent = await AgentRepository.findOne({
            where: {
                id: agentId,
                deleted_at: null,
            },
            include: [
                {
                    model: Files,
                    as: "profileUrl",
                    attributes: ["storage_uri"],
                },
            ],
            transaction,
        });

        if (!agent) return null;
        const data = agent.get({ plain: true });
        const profile_picture = data.profileUrl?.storage_uri ? getPublicS3Url(data.profileUrl.storage_uri) : null;
        delete data.profileUrl;
        delete data.profile_url_id;
        const areaIds = normalizeArray(data.area_ids);
        const developerIds = normalizeArray(data.developer_ids);
        const promotionIds = normalizeArray(data.promotion_ids);

        // Fetch related data in parallel
        const [areas, developers, promotions] = await Promise.all([
            areaIds.length
                ? AreaRepository.findAll({
                    where: { id: { [Op.in]: areaIds } },
                    transaction,
                })
                : [],
            developerIds.length
                ? DeveloperRepository.findAll({
                    where: { id: { [Op.in]: developerIds } },
                    transaction,
                })
                : [],
            promotionIds.length
                ? PromotionRepository.findAll({
                    where: { id: { [Op.in]: promotionIds } },
                    transaction,
                })
                : [],
        ]);



        return {
            ...data,
            profile_picture,
            areas,
            developers,
            promotions,
        };
    } catch (error) {
        console.error("Error in getAgentById service:", error);
        throw error;
    }
}

export const getAllAgents = async (transaction: Transaction, page: number = 1, limit: number = 12, search: string) => {
    try {
        const result = await AgentRepository.getAgentsRecordsWithPagination(transaction, page, limit, search);
        const { rows: agents, count } = result;

        const totalPages = Math.ceil(count / limit);
        const hasNextPage = page < totalPages;
        const hasPrevPage = page > 1;

        return {
            agents,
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
        console.error("Error in getAllAgents service:", error);
        throw error;
    }
};


export const updateAgentDetails = async (
    userId: string,
    agentReqData: {
        agent_id: string;
        name: string;
        status: string;
        country?: string;
        languages?: string;
        area_ids?: string[];
        developer_ids?: string[];
        promotion_ids?: string[];
        description?: string;
        email?: string;
        phone_number?: string;
        personal_email?: string;
        personal_phone_number?: string;
        properties_ids?: string[];
        calendly_link?: string;
        broker_card_number?: string;
        broker_card_expiration_date?: string;
    },
    transaction: Transaction,
    profile_picture?: Express.Multer.File

) => {
    try {
        const { agent_id, name, status, languages,
            country, area_ids,
            developer_ids, promotion_ids,
            description, email, phone_number,
            personal_email,
            personal_phone_number,
            properties_ids,
            calendly_link,
            broker_card_number,
            broker_card_expiration_date
        } = agentReqData;

        // Validate input data
        if (!agent_id) {
            throw createError(
                "Agent ID is required",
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


        const agentDetails = await AgentRepository.findOne({
            where: {
                id: agent_id,
                deleted_at: null,
            },
            transaction,
        });

        if (!agentDetails) {
            throw createError(
                "Agent not found",
                "AGENT_NOT_FOUND",
                404
            );
        }

        if (area_ids) {
            const checkIsValidAreaIds = await AreaRepository.findAll({
                where: {
                    id: {
                        [Op.in]: normalizeArray(area_ids)
                    }
                }
            });
            if (checkIsValidAreaIds.length !== normalizeArray(area_ids).length) {
                throw createError(
                    "Invalid area ids",
                    "INVALID_AREA_IDS",
                    400
                );
            }
        }

        if (developer_ids) {
            const checkIsValidDeveloperIds = await DeveloperRepository.findAll({
                where: {
                    id: {
                        [Op.in]: normalizeArray(developer_ids)
                    }
                }
            });
            if (checkIsValidDeveloperIds.length !== normalizeArray(developer_ids).length) {
                throw createError(
                    "Invalid developer ids",
                    "INVALID_DEVELOPER_IDS",
                    400
                );
            }
        }

        if (promotion_ids) {
            const checkIsValidPromotionIds = await PromotionRepository.findAll({
                where: {
                    id: {
                        [Op.in]: normalizeArray(promotion_ids)
                    }
                }
            });
            if (checkIsValidPromotionIds.length !== normalizeArray(promotion_ids).length) {
                throw createError(
                    "Invalid promotion ids",
                    "INVALID_PROMOTION_IDS",
                    400
                );
            }
        }

        if (properties_ids) {
            const checkIsValidPropertiesIds = await findAllListing({
                where: {
                    id: {
                        [Op.in]: normalizeArray(properties_ids)
                    }
                }
            });
            if (checkIsValidPropertiesIds.length !== normalizeArray(properties_ids).length) {
                throw createError(
                    "Invalid properties ids",
                    "INVALID_PROPERTIES_IDS",
                    400
                );
            }
        }


        if (email) {
            const isEmailExists = await AgentRepository.findOne({
                where: {
                    email: email.toLowerCase(),
                    id: { [Op.ne]: agent_id },
                },
                transaction,
                paranoid: false,
            });

            if (isEmailExists) {
                throw createError(
                    "Email already in use by another agent",
                    "AGENT_EXISTS",
                    409
                );
            }
        }



        let profilePictureId = agentDetails.profile_picture_id;
        if (profile_picture) {

            // Upload new file first
            const { storage_uri, sha256 } = await uploadToS3({
                fileBuffer: profile_picture.buffer,
                mimeType: profile_picture.mimetype,
                originalName: profile_picture.originalname,
                keyPrefix: `agent_profile_picture/${agent_id}`
            });

            if (agentDetails.profile_picture_id) {
                const existingFile = await findOneFiles({
                    where: { id: agentDetails.profile_picture_id },
                    transaction,
                });

                if (existingFile?.storage_uri) {
                    await deleteFromS3(existingFile.storage_uri);
                }
                await updateFiles(
                    {
                        storage_uri,
                        sha256,
                        original_name: profile_picture.originalname,
                        mime_type: profile_picture.mimetype,
                        size_bytes: profile_picture.size,
                    },
                    {
                        where: { id: agentDetails.profile_picture_id },
                        transaction,
                    }
                );
            } else {
                const newFile = await createFiles(
                    {
                        storage_uri,
                        original_name: profile_picture.originalname,
                        mime_type: profile_picture.mimetype,
                        size_bytes: profile_picture.size,
                        sha256,
                        uploaded_by_user_id: userId,
                        virus_scan_status: "unknown",
                    },
                    { transaction }
                );
                profilePictureId = newFile.id;
            }
        }
        await AgentRepository.update(
            {
                name,
                status,
                country,
                languages: languages ? normalizeArray(languages) : null,
                area_ids: area_ids ? normalizeArray(area_ids) : null,
                developer_ids: developer_ids ? normalizeArray(developer_ids) : null,
                promotion_ids: promotion_ids ? normalizeArray(promotion_ids) : null,
                profile_url_id: profilePictureId,
                description: description ? description : null,
                email: email ? email : null,
                phone_number: phone_number ? phone_number : null,
                properties_ids: properties_ids ? normalizeArray(properties_ids) : null,
                calendly_link: calendly_link ? calendly_link : null,
                broker_card_number: broker_card_number ? broker_card_number : null,
                broker_card_expiration_date: broker_card_expiration_date ? broker_card_expiration_date : null,
                personal_email: personal_email ? personal_email : null,
                personal_phone_number: personal_phone_number ? personal_phone_number : null,
            },
            {
                where: { id: agent_id },
                transaction,
            }
        );


        return {
            agent: {
                id: agent_id

            },
            message:
                "Agent details updated successfully.",
        };
    } catch (error) {
        console.error("Error in updateAgent service:", error);
        throw error;
    }
};

export const createAgent = async (
    userId: string,
    agentReqData: {
        name: string;
        status: string;
        country: string;
        languages: string;
        area_ids?: string[];
        developer_ids?: string[];
        promotion_ids?: string[];
        description?: string;
        email?: string;
        phone_number?: string;
        personal_email?: string;
        personal_phone_number?: string;
        properties_ids?: string[];
        calendly_link?: string;
        broker_card_number?: string;
        broker_card_expiration_date?: string;

    },
    transaction: Transaction,
    profile_picture?: Express.Multer.File
) => {
    try {
        const { name, status, country,
            languages, area_ids,
            developer_ids,
            promotion_ids,
            description,
            email,
            phone_number,
            personal_email,
            personal_phone_number,
            properties_ids,
            calendly_link,
            broker_card_number,
            broker_card_expiration_date
        } = agentReqData;


        if (!name) {
            throw createError(
                "Name is required",
                "MISSING_FIELDS",
                400
            );
        }

        if (email) {
            const existingAgent = await AgentRepository.findOne({
                where: { email: email.toLowerCase() },
                paranoid: false,
                transaction
            });

            if (existingAgent) {
                throw createError(
                    "Agent with this email already exists",
                    "AGENT_EXISTS",
                    409
                );
            }
        }


        if (area_ids) {
            const checkIsValidAreaIds = await AreaRepository.findAll({
                where: {
                    id: {
                        [Op.in]: normalizeArray(area_ids)
                    }
                }
            });
            if (checkIsValidAreaIds.length !== normalizeArray(area_ids).length) {
                throw createError(
                    "Invalid area ids",
                    "INVALID_AREA_IDS",
                    400
                );
            }
        }

        if (developer_ids) {
            const checkIsValidDeveloperIds = await DeveloperRepository.findAll({
                where: {
                    id: {
                        [Op.in]: normalizeArray(developer_ids)
                    }
                }
            });
            if (checkIsValidDeveloperIds.length !== normalizeArray(developer_ids).length) {
                throw createError(
                    "Invalid developer ids",
                    "INVALID_DEVELOPER_IDS",
                    400
                );
            }
        }

        if (promotion_ids) {
            const checkIsValidPromotionIds = await PromotionRepository.findAll({
                where: {
                    id: {
                        [Op.in]: normalizeArray(promotion_ids)
                    }
                }
            });
            if (checkIsValidPromotionIds.length !== normalizeArray(promotion_ids).length) {
                throw createError(
                    "Invalid promotion ids",
                    "INVALID_PROMOTION_IDS",
                    400
                );
            }
        }

        if (properties_ids) {
            const checkIsValidPropertiesIds = await findAllListing({
                where: {
                    id: {
                        [Op.in]: normalizeArray(properties_ids)
                    }
                }
            });
            if (checkIsValidPropertiesIds.length !== normalizeArray(properties_ids).length) {
                throw createError(
                    "Invalid properties ids",
                    "INVALID_PROPERTIES_IDS",
                    400
                );
            }
        }

        // Create developer within transaction
        const newAgent = await AgentRepository.create(
            {
                name,
                status,
                country,
                languages: languages ? normalizeArray(languages) : null,
                area_ids: area_ids ? normalizeArray(area_ids) : null,
                developer_ids: developer_ids ? normalizeArray(developer_ids) : null,
                promotion_ids: promotion_ids ? normalizeArray(promotion_ids) : null,
                description: description ? description : null,
                email: email ? email : null,
                phone_number: phone_number ? phone_number : null,
                properties_ids: properties_ids ? normalizeArray(properties_ids) : null,
                calendly_link: calendly_link ? calendly_link : null,
                broker_card_number: broker_card_number ? broker_card_number : null,
                broker_card_expiration_date: broker_card_expiration_date ? broker_card_expiration_date : null,
                personal_email: personal_email ? personal_email : null,
                personal_phone_number: personal_phone_number ? personal_phone_number : null,
            },
            transaction
        );

        const agentId = newAgent.dataValues?.id || newAgent.getDataValue("id");

        if (!newAgent || !agentId) {
            throw createError(
                "Failed to create Agent account",
                "AGENT_CREATION_FAILED",
                500
            );
        }

        if (profile_picture) {
            const { storage_uri, sha256 } = await uploadToS3({
                fileBuffer: profile_picture.buffer,
                mimeType: profile_picture.mimetype,
                originalName: profile_picture.originalname,
                keyPrefix: `agent_profile_picture/${agentId}`
            });
            const fileRecord = await createFiles({
                storage_uri,
                original_name: profile_picture.originalname,
                mime_type: profile_picture.mimetype,
                size_bytes: profile_picture.size,
                sha256,
                uploaded_by_user_id: userId,
                virus_scan_status: "unknown",
            }, { transaction });
            console.log("fileRecord", fileRecord.id);

            await AgentRepository.update({
                profile_url_id: fileRecord.id,
            }, {
                where: { id: agentId },
                transaction,
            });

        }


        return {
            agent: {
                id: agentId,
                email: newAgent.dataValues?.email || newAgent.getDataValue("email"),
            },
            message:
                "Agent registered successfully.",
        };
    } catch (error) {
        console.log("error", error);
        console.error("Error in createAgent service:", error);
        throw error;
    }
};

