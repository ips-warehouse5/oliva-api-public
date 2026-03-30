import { db } from "../models";
import { Op, Transaction } from "sequelize";
import BaseRepository from "./BaseRepository";
import { OlivaPromotionDTO, OlivaPropertyDTO } from "../transformers/BeHomesTransformer";
import PlatformRepository from "./PlatformRepository";

const SOURCE = "BEHOME";

const { Promotion, PropertyExternalMapping, Listing, PromotionExternalMapping } = db;


class PropertyExternalMappingRepository extends BaseRepository<typeof PropertyExternalMapping> {
    platformId: string = "";
    constructor() {
        super(PropertyExternalMapping);
    }

    async markPromotionCompleted(

        dto: OlivaPromotionDTO,
        promotionId: string,
        transaction?: Transaction
    ): Promise<void> {

        await PromotionExternalMapping.create(
            {
                promotion_id: promotionId,
                platform_id: dto.created_platform_id,
                external_promotion_id: dto.external_id,
                external_promotion_numeric_id: dto.numeric_id
            },
            { transaction }
        );
    }

    async upsertFromExternalPromotion(
        dto: OlivaPromotionDTO,
        transaction?: Transaction
    ): Promise<string | null> {
        const externalRef = await PromotionExternalMapping.findOne({
            where: {
                platform_id: dto.created_platform_id,
                external_promotion_id: dto.external_id
            },
            transaction
        });

        if (!externalRef) {
            const property = await Promotion.create(
                {
                    name: dto.name,
                    overview: dto.overview,
                    developer_id: dto.developer_id,
                    area_id: dto.area_id,
                    value_propositions: dto.value_propositions,
                    payment_plans: dto.payment_plans,
                    sales_date: dto.sales_date,
                    city: dto.city,
                    country: dto.country,
                    created_platform_id: dto.created_platform_id,
                    updated_platform_id: dto.updated_platform_id,

                },
                { transaction }
            );
            return property.id;
        }

        return;
    }

    async upsertFromExternal(
        dto: OlivaPropertyDTO,
        transaction?: Transaction
    ): Promise<string | false> {
        const externalRef = await this.model.findOne({
            where: {
                platform_id: dto.created_platform_id,
                external_property_id: dto.external_id
            },
            transaction
        });

        // -----------------------------
        // CREATE FLOW
        // -----------------------------
        if (!externalRef) {
            const property = await Listing.create(
                {
                    name: dto.name,
                    description: dto.description,
                    type: dto.type,
                    status: "draft",
                    latitude: dto.latitude,
                    longitude: dto.longitude,
                    developer_id: dto.developer_id,
                    area_id: dto.area_id,
                    sales_date: dto.sales_date,
                    created_platform_id: dto.created_platform_id,
                    updated_platform_id: dto.updated_platform_id,
                    asking_price: dto.asking_price,
                    built_up_area: dto.built_up_area,
                    beds: dto.beds,
                    floor_plan: dto.floor_plan,
                    promotion_id: dto.promotion_id

                },
                { transaction }
            );

            await this.model.create(
                {
                    property_id: property.id,
                    platform_id: dto.created_platform_id,
                    external_property_id: dto.external_id,
                    external_property_numeric_id: dto.numeric_id
                },
                { transaction }
            );

            return property.id;
        }


        return false;
    }

    /**
     * Find property by external source + external id
     */
    async findByExternalId(
        externalId: string,
        transaction?: Transaction
    ) {
        return this.model.findOne({
            where: {
                source_name: SOURCE,
                external_property_id: externalId
            },
            include: [
                {
                    model: db.Listing,
                    as: "listing",
                },
            ],
            transaction
        });
    }
}

export default new PropertyExternalMappingRepository();
