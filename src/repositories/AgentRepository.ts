import { db } from "../models";
import { Op } from "sequelize";
import envs from "@/utils/envConfig";
import { getPublicS3Url } from "@/utils/s3-utils";
import BaseRepository from "./BaseRepository";
import AreaRepository from "./AreaRepository";
import DeveloperRepository from "./DeveloperRepository";
import PromotionRepository from "./PromotionRepository";
import { findAllListing } from "./ListingRepository";

const { Agent, Files } = db;

class AgentRepository extends BaseRepository<typeof Agent> {
    constructor() {
        super(Agent);
    }


    getAgentsRecordsWithPagination = async (
        transaction: any,
        page: number = 1,
        limit: number = 12,
        search?: string
    ) => {
        const offset = (page - 1) * limit;

        const whereClause: any = {};
        if (search) {
            whereClause.name = { [Op.iLike]: `%${search}%` };
        }

        const { rows, count } = await this.model.findAndCountAll({
            where: whereClause,
            include: [
                {
                    model: Files,
                    as: "profileUrl",
                    attributes: ["storage_uri"],
                    required: false,
                },
            ],
            order: [["created_at", "DESC"]],
            limit,
            offset,
            distinct: true,
            transaction,
        });

        const agents = rows.map(agent => agent.get({ plain: true }));
        const areaIds = new Set();
        const developerIds = new Set();
        const promotionIds = new Set();
        const propertiesIds = new Set();

        for (const agent of agents) {
            agent.area_ids?.forEach(id => (id) ? areaIds.add(id) : null);
            agent.developer_ids?.forEach(id => (id) ? developerIds.add(id) : null);
            agent.promotion_ids?.forEach(id => (id) ? promotionIds.add(id) : null);
            agent.properties_ids?.forEach(id => (id) ? propertiesIds.add(id) : null);
        }

        const [areas, developers, promotions, properties] = await Promise.all([
            areaIds.size
                ? AreaRepository.findAll({
                    where: { id: { [Op.in]: [...areaIds] } },
                    transaction,
                })
                : [],
            developerIds.size
                ? DeveloperRepository.findAll({
                    where: { id: { [Op.in]: [...developerIds] } },
                    transaction,
                })
                : [],
            promotionIds.size
                ? PromotionRepository.findAll({
                    where: { id: { [Op.in]: [...promotionIds] } },
                    transaction,
                })
                : [],
            propertiesIds.size
                ? findAllListing({
                    where: { id: { [Op.in]: [...propertiesIds] } },
                    transaction,
                })
                : [],
        ]);

        const areaMap = Object.fromEntries(
            areas.map(a => [a.id, a.get ? a.get({ plain: true }) : a])
        );
        const developerMap = Object.fromEntries(
            developers.map(d => [d.id, d.get ? d.get({ plain: true }) : d])
        );
        const promotionMap = Object.fromEntries(
            promotions.map(p => [p.id, p.get ? p.get({ plain: true }) : p])
        );
        const propertyMap = Object.fromEntries(
            properties.map(p => [p.id, p.get ? p.get({ plain: true }) : p])
        );



        const data = agents.map(agent => ({
            id: agent.id,
            name: agent.name,
            status: agent.status,
            country: agent.country,
            languages: agent.languages,
            profile_url: agent.profileUrl?.storage_uri
                ? getPublicS3Url(agent.profileUrl.storage_uri)
                : null,
            created_at: agent.created_at,
            updated_at: agent.updated_at,
            areas: agent.area_ids?.map(id => areaMap[id]).filter(Boolean) || [],
            developers: agent.developer_ids?.map(id => developerMap[id]).filter(Boolean) || [],
            promotions: agent.promotion_ids?.map(id => promotionMap[id]).filter(Boolean) || [],
            description: agent.description,
            email: agent.email,
            phone_number: agent.phone_number,
            personal_email: agent.personal_email,
            personal_phone_number: agent.personal_phone_number,
            properties_ids: agent.properties_ids?.map(id => propertyMap[id]).filter(Boolean) || [],
            calendly_link: agent.calendly_link,
            broker_card_number: agent.broker_card_number,
            broker_card_expiration_date: agent.broker_card_expiration_date,
        }));

        return {
            rows: data,
            count
        };
    };

}

export default new AgentRepository();