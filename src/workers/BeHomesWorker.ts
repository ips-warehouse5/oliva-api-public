import ExternalSyncPageRepository from "../repositories/ExternalSyncPageRepository";
import { db } from "../models";
import { Op, Transaction } from "sequelize";
import { sleep } from "../utils/sleep";
import { fetchBehomesPage } from "../services/behomesApi"
const { ExternalSyncPage } = db;
import {
    transformBehomesToOliva, transformBehomesToOlivaDeveloper,
    transformBehomesToOlivaPromotion,
    transformBehomesToOlivaArea
} from "@/transformers/BeHomesTransformer";
import PropertyExternalMappingRepository from "@/repositories/PropertyExternalMappingRepository";
import PlatformRepository from "@/repositories/PlatformRepository";
import DeveloperRepository from "@/repositories/DeveloperRepository";
import AreaRepository from "@/repositories/AreaRepository";
import envs from "@/utils/envConfig";
import { uploadFromUrlToS3 } from "@/utils/s3-utils";
import { createFiles, findOneFiles, updateFiles } from "@/repositories/FilesRepository";
import { upsertListingMedia } from "@/repositories/ListingMediaRepository";
import { upsertListingAddress } from "@/repositories/ListingAddressesRepository";
import { preloadSlugMap, generateUniqueSlugFromMap, upsertListingSEO } from "@/repositories/ListingSEORepository";



const SOURCE = "BEHOME";
const REQUEST_DELAY = Number(envs.BEHOMES_REQUEST_DELAY_MS || 1000);
const MIN_DELAY_MS = 1 * 60 * 1000; // 1 minute
const MAX_DELAY_MS = 1 * 60 * 1000; // 1 minutes
// Get today's start and end
const startOfToday = new Date();
startOfToday.setHours(0, 0, 0, 0);

const endOfToday = new Date();
endOfToday.setHours(23, 59, 59, 999);


export async function runBehomesSync(
    syncType: "offplan" | "resale"
): Promise<void> {
    const platform = await PlatformRepository.getPlatformByShortName("BEHOME");
    await ExternalSyncPageRepository.ensureInitialPageExists(SOURCE, syncType);
    const platform_id = platform.id;
    const slugMap = await preloadSlugMap();

    // // Recover stuck pages
    await ExternalSyncPageRepository.update(
        { status: "pending" },
        {
            where: {
                source_name: SOURCE,
                sync_type: syncType,
                status: "in_progress",
                updated_at: {
                    [Op.gte]: startOfToday,
                    [Op.lte]: endOfToday
                }
            },
        }
    );

    while (true) {
        const page = await ExternalSyncPageRepository.getNextPendingPage(SOURCE, syncType);

        if (!page) break;
        console.log("page id", page?.id)
        console.log("page page_number", page?.page_number)
        try {
            await db.sequelize.transaction(async (transaction) => {
                await ExternalSyncPageRepository.markPageInProgress(page.id, transaction);

                const data = await fetchBehomesPage(page.page_number);
                const maxPages = data.filter_params.max_pages;

                // Ensure all pages exist
                for (let i = 1; i <= maxPages; i++) {
                    await ExternalSyncPage.findOrCreate({
                        where: {
                            source_name: SOURCE,
                            sync_type: syncType,
                            page_number: i
                        },
                        defaults: { status: "pending" },
                        transaction: transaction
                    });
                }

                let processed = 0;

                for (const item of data.response) {
                    if (
                        (syncType === "offplan" && item.OffplanOrSecondary !== "Off-plan") ||
                        (syncType === "resale" && item.OffplanOrSecondary !== "Secondary")
                    ) {
                        continue;
                    }
                    let property_processed = 0;
                    let area_id = null;
                    let developer_id = null;
                    let dto = transformBehomesToOlivaPromotion(item);
                    dto.created_platform_id = platform_id;
                    dto.updated_platform_id = platform_id;
                    //console.log("item.organization", item.organization)
                    let developerDto;
                    if (item.Organisation || item.organisation) {

                        let organizationData = item.Organisation || item.organisation;
                        developerDto = transformBehomesToOlivaDeveloper(organizationData);
                        const isDeveloperExists = await DeveloperRepository.findOne({
                            where: {
                                name: developerDto.name,
                                email: developerDto.email
                            }
                        });
                        if (!isDeveloperExists) {
                            const newDeveloper = await DeveloperRepository.create(
                                {
                                    email: developerDto.email,
                                    name: developerDto.name,
                                    description: developerDto.description,
                                    website_url: developerDto.website_url,
                                    phone_number: developerDto.phone_number,
                                    created_platform_id: platform.id,
                                    updated_platform_id: platform.id,
                                },
                                transaction
                            );
                            dto.developer_id = newDeveloper.id;
                            developer_id = newDeveloper.id;
                        } else {
                            dto.developer_id = isDeveloperExists.id;
                            developerDto.image_url = null;
                            developer_id = isDeveloperExists.id;
                        }

                    }

                    //console.log("item.District", item.District)
                    let areaDto;
                    if (item.District) {
                        areaDto = transformBehomesToOlivaArea(item.District);
                        const isAreaExists = await AreaRepository.findOne({
                            where: {
                                name: areaDto.name
                            }
                        });
                        if (!isAreaExists) {
                            const newArea = await AreaRepository.create(
                                {
                                    name: areaDto.name,
                                    description: areaDto.description,
                                    latitude: areaDto.latitude,
                                    longitude: areaDto.longitude,
                                    created_platform_id: platform.id,
                                    updated_platform_id: platform.id,
                                },
                                transaction
                            );
                            dto.area_id = newArea.id;
                            area_id = newArea.id;
                        } else {
                            dto.area_id = isAreaExists.id;
                            areaDto.image_url = null;
                            area_id = isAreaExists.id;
                        }
                    }
                    console.log("promotion dto", dto)
                    const promotionId = await PropertyExternalMappingRepository.upsertFromExternalPromotion(dto, transaction);
                    for (const property of item.Layouts) {
                        let propertyDto = transformBehomesToOliva(property, item);
                        propertyDto.promotion_id = promotionId;
                        propertyDto.created_platform_id = platform_id;
                        propertyDto.updated_platform_id = platform_id;
                        propertyDto.area_id = area_id;
                        propertyDto.developer_id = developer_id;
                        const propertyId = await PropertyExternalMappingRepository.upsertFromExternal(propertyDto, transaction);
                        console.log("propertyId", propertyId)

                        if (propertyId) {
                            await upsertListingAddress(
                                {
                                    listing_id: propertyId,
                                    address_line1: propertyDto.address,
                                    district: propertyDto.district,
                                    city: propertyDto.city,
                                    country: propertyDto.country,
                                    latitude: propertyDto.latitude,
                                    longitude: propertyDto.longitude,
                                },
                                { transaction }
                            );
                        }

                        const updates: any = {};
                        if (item.Images?.length) {
                            updates.photos = item.Images;
                        }

                        if (item.VideoPresentation?.length) {
                            updates.video_links = [item.VideoPresentation];
                        }

                        if (propertyDto.floor_plan?.length) {
                            updates.floorplans = propertyDto.floor_plan;
                        }

                        if (item.Folder?.length) {
                            let investment_memo = []
                            investment_memo = item.Folder.map(element => element.fileFile);
                            updates.investment_memo = investment_memo;
                        }

                        if (propertyId && Object.keys(updates).length > 0) {
                            console.log("propertyId", propertyId)
                            await upsertListingMedia(
                                {
                                    listing_id: propertyId,
                                    ...updates,
                                },
                                { transaction }
                            );
                        }
                        const slug = generateUniqueSlugFromMap(
                            propertyDto.name,
                            slugMap
                        );
                        await upsertListingSEO(
                            {
                                listing_id: propertyId,
                                title: propertyDto.name,
                                description: propertyDto.description,
                                slug,
                            },
                            { transaction }
                        );

                        property_processed++;
                        console.log("property_processed", property_processed)
                    }

                    if (developerDto && developerDto?.image_url && dto.developer_id) {

                        const { storage_uri, sha256, original_name, mime_type, size_bytes } = await uploadFromUrlToS3({
                            url: developerDto.image_url,
                            keyPrefix: `developer_profile_picture/${dto.developer_id}`
                        });

                        const fileRecord = await createFiles({
                            storage_uri,
                            original_name,
                            mime_type,
                            size_bytes,
                            sha256,
                            virus_scan_status: "unknown",
                        }, { transaction });

                        await DeveloperRepository.update({
                            profile_picture_id: fileRecord.id,
                        }, {
                            where: { id: dto.developer_id },
                            transaction,
                        });
                    }
                    await PropertyExternalMappingRepository.markPromotionCompleted(dto, promotionId, transaction);
                    processed++;
                }

                await ExternalSyncPageRepository.markPageCompleted(page.id, processed, transaction);

            });

            console.log(`${page.page_number} data completed`)
            const randomDelay = Math.floor(Math.random() * (MAX_DELAY_MS - MIN_DELAY_MS + 1)) + MIN_DELAY_MS;
            console.log("randomDelay", randomDelay)
            await sleep(REQUEST_DELAY);
        } catch (err) {
            console.log("error", err);
            await ExternalSyncPageRepository.markPageFailed(page.id, err as Error);
            //  await transaction.rollback();

        }
        //await transaction.commit();

    }
}
