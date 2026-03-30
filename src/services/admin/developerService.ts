import DeveloperRepository from "../../repositories/DeveloperRepository";

import { createError } from "../../helpers/common";
import { Transaction } from "sequelize";
import { db } from "../../models";
import envs from "@/utils/envConfig";
const { Developer, Files } = db;
import { createFiles, findOneFiles, updateFiles } from "@/repositories/FilesRepository";
import { Op } from "sequelize";
import { uploadToS3, deleteFromS3, getPublicS3Url } from "@/utils/s3-utils";



export const deleteDeveloper = async (developerId: string, transaction: Transaction) => {
    try {
        const developer = await DeveloperRepository.findOne({
            where: {
                id: developerId,
                deleted_at: null,
            },
            transaction,
        });
        console.log("developer", developer)
        if (!developer) {
            throw createError(
                "Developer not found",
                "DEVELOPER_NOT_FOUND",
                404
            );
        }
        await DeveloperRepository.update({ deleted_at: new Date() }, { where: { id: developerId }, transaction });
        return true;
    } catch (error) {
        console.error("Error in deleteDeveloper service:", error);
        throw error;
    }
}

export const getDeveloperById = async (developerId: string, transaction: Transaction) => {
    try {
        const developer = await DeveloperRepository.findOne({
            where: {
                id: developerId,
                deleted_at: null,
            },
            include: [
                {
                    model: Files,
                    as: "profilePicture",
                    attributes: ["storage_uri"],
                },
            ],
            transaction,
        });

        if (!developer) return null;
        const data = developer.get({ plain: true });
        const profile_picture = data.profilePicture?.storage_uri ? getPublicS3Url(data.profilePicture.storage_uri) : null;
        delete data.profilePicture;
        delete data.profile_picture_id;
        return {
            ...data,
            profile_picture,
        };
    } catch (error) {
        console.error("Error in getDeveloperById service:", error);
        throw error;
    }
}

export const getAllDevelopers = async (transaction: Transaction, page: number = 1, limit: number = 12, search: string) => {
    try {
        const result = await DeveloperRepository.getDevelopersRecordsWithPagination(transaction, page, limit, search);
        const { rows: developers, count } = result;

        const totalPages = Math.ceil(count / limit);
        const hasNextPage = page < totalPages;
        const hasPrevPage = page > 1;

        return {
            developers,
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
        console.error("Error in getAllDevelopers service:", error);
        throw error;
    }
};


export const updateDeveloperDetails = async (
    developerReqData: {
        developerId: string;
        name: string;
        email: string;
        profile_picture?: Express.Multer.File;
        description?: string;
        blog_url?: string;
        website_url?: string;
        phone_number?: string;
        userId?: string;
        agent_url?: string;
        contact_name?: string;
    },
    transaction: Transaction
) => {
    try {
        const { developerId, name, email } = developerReqData;

        // Validate input data
        if (!developerId) {
            throw createError(
                "Developer ID is required",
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

        if (!email) {
            throw createError(
                "Email is required",
                "MISSING_FIELDS",
                400
            );
        }

        const developerDetails = await DeveloperRepository.findOne({
            where: {
                id: developerId,
                deleted_at: null,
            },
            transaction,
        });

        if (!developerDetails) {
            throw createError(
                "Developer not found",
                "DEVELOPER_NOT_FOUND",
                404
            );
        }


        // Check if user already exists
        const isEmailExists = await DeveloperRepository.findOne({
            where: {
                email: email.toLowerCase(),
                id: { [Op.ne]: developerId },
            },
            paranoid: false,
            transaction,
        });

        if (isEmailExists) {
            throw createError(
                "Email already in use by another developer",
                "DEVELOPER_EXISTS",
                409
            );
        }

        const profile_picture = developerReqData.profile_picture;
        let profilePictureId = developerDetails.profile_picture_id;
        if (profile_picture) {

            // Upload new file first
            const { storage_uri, sha256 } = await uploadToS3({
                fileBuffer: profile_picture.buffer,
                mimeType: profile_picture.mimetype,
                originalName: profile_picture.originalname,
                keyPrefix: `developer_profile_picture/${developerId}`
            });

            if (developerDetails.profile_picture_id) {
                const existingFile = await findOneFiles({
                    where: { id: developerDetails.profile_picture_id },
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
                        where: { id: developerDetails.profile_picture_id },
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
                        uploaded_by_user_id: developerReqData.userId,
                        virus_scan_status: "unknown",
                    },
                    { transaction }
                );
                profilePictureId = newFile.id;
            }
        }
        await DeveloperRepository.update(
            {
                name,
                email,
                description: developerReqData.description,
                blog_url: developerReqData.blog_url,
                website_url: developerReqData.website_url,
                phone_number: developerReqData.phone_number,
                profile_picture_id: profilePictureId,
                agent_url: developerReqData.agent_url ? developerReqData.agent_url : null,
                contact_name: developerReqData.contact_name ? developerReqData.contact_name : null,
            },
            {
                where: { id: developerId },
                transaction,
            }
        );


        return {
            developer: {
                id: developerId

            },
            message:
                "Developer details updated successfully.",
        };
    } catch (error) {
        console.error("Error in updateDeveloper service:", error);
        throw error;
    }
};

export const registerDeveloper = async (
    developerReqData: {
        name: string;
        email: string;
        profile_picture?: Express.Multer.File;
        description?: string;
        blog_url?: string;
        website_url?: string;
        phone_number?: string;
        userId?: string;
        agent_url?: string;
        contact_name?: string;
    },
    transaction: Transaction
) => {
    try {
        const { email, name } = developerReqData;

        // Validate input data
        if (!email) {
            throw createError(
                "Email is required",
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

        // Check if user already exists
        const existingDeveloper = await DeveloperRepository.findOne({
            where: { email: email },
            paranoid: false,
            transaction
        });
        console.log("existingDeveloper", existingDeveloper)

        if (existingDeveloper) {
            throw createError(
                "Developer with this email already exists",
                "DEVELOPER_EXISTS",
                409
            );
        }

        console.log("developerReqData", developerReqData);
        // Create developer within transaction
        const newDeveloper = await DeveloperRepository.create(
            {
                email,
                name,
                description: developerReqData.description ? developerReqData.description : null,
                blog_url: developerReqData.blog_url ? developerReqData.blog_url : null,
                website_url: developerReqData.website_url ? developerReqData.website_url : null,
                phone_number: developerReqData.phone_number ? developerReqData.phone_number : null,
                agent_url: developerReqData.agent_url ? developerReqData.agent_url : null,
                contact_name: developerReqData.contact_name ? developerReqData.contact_name : null,
            },
            transaction
        );

        // Access the actual data values instead of the shadowed properties
        const developerId = newDeveloper.dataValues?.id || newDeveloper.getDataValue("id");

        if (!newDeveloper || !developerId) {
            throw createError(
                "Failed to create Developer account",
                "DEVELOPER_CREATION_FAILED",
                500
            );
        }

        if (developerReqData.profile_picture) {
            const { storage_uri, sha256 } = await uploadToS3({
                fileBuffer: developerReqData.profile_picture.buffer,
                mimeType: developerReqData.profile_picture.mimetype,
                originalName: developerReqData.profile_picture.originalname,
                keyPrefix: `developer_profile_picture/${developerId}`
            });
            const fileRecord = await createFiles({
                storage_uri,
                original_name: developerReqData.profile_picture.originalname,
                mime_type: developerReqData.profile_picture.mimetype,
                size_bytes: developerReqData.profile_picture.size,
                sha256,
                uploaded_by_user_id: developerReqData.userId,
                virus_scan_status: "unknown",
            }, { transaction });
            console.log("fileRecord", fileRecord.id);

            await DeveloperRepository.update({
                profile_picture_id: fileRecord.id,
            }, {
                where: { id: developerId },
                transaction,
            });

        }


        return {
            developer: {
                id: developerId,
                email: newDeveloper.dataValues?.email || newDeveloper.getDataValue("email"),
            },
            message:
                "Developer registered successfully.",
        };
    } catch (error) {
        console.log("error", error);
        console.error("Error in registerDeveloper service:", error);
        throw error;
    }
};

