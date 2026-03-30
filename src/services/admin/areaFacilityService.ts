import AreaFacilityRepository from "../../repositories/AreaFacilityRepository";
import AreaRepository from "../../repositories/AreaRepository";

import { createError } from "../../helpers/common";
import { Transaction } from "sequelize";
import { db } from "../../models";
import envs from "@/utils/envConfig";
const { AreaFacility, Files } = db;
import { createFiles, findOneFiles, updateFiles } from "@/repositories/FilesRepository";
import { Op } from "sequelize";
import { uploadToS3, deleteFromS3, getPublicS3Url } from "@/utils/s3-utils";


export const deleteAreaFacility = async (areaFacilityId: string, transaction: Transaction) => {
    try {
        const areaFacility = await AreaFacilityRepository.findOne({
            where: {
                id: areaFacilityId,
                deleted_at: null,
            },
            transaction,
        });
        console.log("areaFacility", areaFacility)
        if (!areaFacility) {
            throw createError(
                "AreaFacility not found",
                "AREA_FACILITY_NOT_FOUND",
                404
            );
        }
        await AreaFacilityRepository.update({ deleted_at: new Date() }, { where: { id: areaFacilityId }, transaction });
        return true;
    } catch (error) {
        console.error("Error in deleteAreaFacility service:", error);
        throw error;
    }
}

export const getAreaFacilityById = async (areaFacilityId: string, transaction: Transaction) => {
    try {
        const areaFacility = await AreaFacilityRepository.findOne({
            where: {
                id: areaFacilityId,
                deleted_at: null,
            },
            include: [
                {
                    model: Files,
                    as: "photoUrl",
                    attributes: ["storage_uri"],
                },
            ],
            transaction,
        });

        if (!areaFacility) return null;
        const data = areaFacility.get({ plain: true });
        const photo_url = data.photoUrl?.storage_uri ? getPublicS3Url(data.photoUrl.storage_uri) : null;
        delete data.photoUrl;
        delete data.photo_id;
        return {
            ...data,
            photo_url,
        };
    } catch (error) {
        console.error("Error in getAreaFacilityById service:", error);
        throw error;
    }
}

export const getAllAreaFacilities = async (transaction: Transaction,
    page: number = 1,
    limit: number = 12,
    search: string,
    area_id: string,
    sortBy: string,
    sortOrder: string
) => {
    try {
        const result = await AreaFacilityRepository.getAreaFacilitiesRecordsWithPagination(transaction, page, limit, search, area_id, sortBy, sortOrder);
        const { rows: areaFacilities, count } = result;

        const totalPages = Math.ceil(count / limit);
        const hasNextPage = page < totalPages;
        const hasPrevPage = page > 1;

        return {
            areaFacilities,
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
        console.error("Error in getAllAreaFacilities service:", error);
        throw error;
    }
};


export const updateAreaFacilityDetails = async (
    reqData: {
        areaFacilityId: string;
        name: string;
        category: string;
        photo_url?: Express.Multer.File;
        description?: string;
        distance_km?: string;
        userId?: string;
    },
    transaction: Transaction
) => {
    try {
        const { areaFacilityId, name, category, description, distance_km } = reqData;

        // Validate input data
        if (!areaFacilityId) {
            throw createError(
                "AreaFacility ID is required",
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

        const areaFacilityDetails = await AreaFacilityRepository.findOne({
            where: {
                id: areaFacilityId,
                deleted_at: null,
            },
            transaction,
        });

        if (!areaFacilityDetails) {
            throw createError(
                "AreaFacility not found",
                "AREA_FACILITY_NOT_FOUND",
                404
            );
        }


        const photo_url = reqData.photo_url;
        let photoUrlId = areaFacilityDetails.photo_url_id;
        if (photo_url) {

            // Upload new file first
            const { storage_uri, sha256 } = await uploadToS3({
                fileBuffer: photo_url.buffer,
                mimeType: photo_url.mimetype,
                originalName: photo_url.originalname,
                keyPrefix: `area_facility/${areaFacilityId}`
            });

            if (areaFacilityDetails.photo_url_id) {
                const existingFile = await findOneFiles({
                    where: { id: areaFacilityDetails.photo_url_id },
                    transaction,
                });

                if (existingFile?.storage_uri) {
                    await deleteFromS3(existingFile.storage_uri);
                }
                await updateFiles(
                    {
                        storage_uri,
                        sha256,
                        original_name: photo_url.originalname,
                        mime_type: photo_url.mimetype,
                        size_bytes: photo_url.size,
                    },
                    {
                        where: { id: areaFacilityDetails.photo_url_id },
                        transaction,
                    }
                );
            } else {
                const newFile = await createFiles(
                    {
                        storage_uri,
                        original_name: photo_url.originalname,
                        mime_type: photo_url.mimetype,
                        size_bytes: photo_url.size,
                        sha256,
                        uploaded_by_user_id: reqData.userId,
                        virus_scan_status: "unknown",
                    },
                    { transaction }
                );
                photoUrlId = newFile.id;
            }
        }
        await AreaFacilityRepository.update(
            {
                name,
                category,
                description,
                distance_km,
                photo_url_id: photoUrlId,
            },
            {
                where: { id: areaFacilityId },
                transaction,
            }
        );

        return {
            areaFacility: {
                id: areaFacilityId

            },
            message:
                "AreaFacility details updated successfully.",
        };
    } catch (error) {
        console.error("Error in updateAreaFacility service:", error);
        throw error;
    }
};

export const insertAreaFacility = async (
    reqData: {
        area_id: string;
        name: string;
        category: string;
        description?: string;
        distance_km?: string;
        photo_url?: Express.Multer.File;
        userId?: string;
    },
    transaction: Transaction
) => {
    try {

        const { name, category, description, distance_km, area_id } = reqData;

        // Validate input data
        if (!name) {
            throw createError(
                "Name is required",
                "MISSING_FIELDS",
                400
            );
        }

        console.log("reqData", reqData);

        const isAreaExist = await AreaRepository.findOne({
            where: {
                id: area_id,
                deleted_at: null,
            },
            transaction,
        });
        if (!isAreaExist) {
            throw createError(
                "Area Details not found",
                "AREA_DETAILS_NOT_FOUND",
                404
            );
        }


        const newAreaFacility = await AreaFacilityRepository.create(
            {
                area_id: area_id,
                name,
                category,
                description: description ? description : "",
                distance_km: distance_km ? parseFloat(distance_km) : 0,
            },
            transaction
        );

        // Access the actual data values instead of the shadowed properties
        const areaFacilityId = newAreaFacility.dataValues?.id || newAreaFacility.getDataValue("id");

        if (!newAreaFacility || !areaFacilityId) {
            throw createError(
                "Failed to create AreaFacility account",
                "AREA_FACILITY_CREATION_FAILED",
                500
            );
        }

        if (reqData.photo_url) {
            const { storage_uri, sha256 } = await uploadToS3({
                fileBuffer: reqData.photo_url.buffer,
                mimeType: reqData.photo_url.mimetype,
                originalName: reqData.photo_url.originalname,
                keyPrefix: `area_facility/${areaFacilityId}`
            });
            const fileRecord = await createFiles({
                storage_uri,
                original_name: reqData.photo_url.originalname,
                mime_type: reqData.photo_url.mimetype,
                size_bytes: reqData.photo_url.size,
                sha256,
                uploaded_by_user_id: reqData.userId,
                virus_scan_status: "unknown",
            }, { transaction });
            console.log("fileRecord", fileRecord.id);

            await AreaFacilityRepository.update({
                photo_url_id: fileRecord.id,
            }, {
                where: { id: areaFacilityId },
                transaction,
            });

        }


        return {
            areaFacility: {
                id: areaFacilityId,
                name: newAreaFacility.dataValues?.name || newAreaFacility.getDataValue("name"),
            },
            message:
                "AreaFacility registered successfully.",
        };
    } catch (error) {
        console.error("Error in registerAreaFacility service:", error);
        throw error;
    }
};

