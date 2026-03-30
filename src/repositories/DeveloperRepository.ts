import { db } from "../models";
import { Op } from "sequelize";
import envs from "@/utils/envConfig";
import { getPublicS3Url } from "@/utils/s3-utils";
import BaseRepository from "./BaseRepository";

const { Developer, Files } = db;

class DeveloperRepository extends BaseRepository<typeof Developer> {
    constructor() {
        super(Developer);
    }


    getDevelopersRecordsWithPagination = async (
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
                    as: "profilePicture",
                    attributes: ["storage_uri"],
                    required: false,
                },
            ],
            order: [["created_at", "DESC"]],
            limit,
            offset,
            distinct: true,
            col: "id",
            transaction,
        });


        const data = rows.map((dev) => {
            const plain = dev.get({ plain: true });

            return {
                id: plain.id,
                name: plain.name,
                email: plain.email,
                phone_number: plain.phone_number,
                description: plain.description,
                blog_url: plain.blog_url,
                website_url: plain.website_url,
                created_at: plain.created_at,
                updated_at: plain.updated_at,
                profile_picture: plain.profilePicture?.storage_uri ? getPublicS3Url(plain.profilePicture.storage_uri) : null,
                agent_url: plain.agent_url ? plain.agent_url : null,
                contact_name: plain.contact_name ? plain.contact_name : null,
            };
        });

        return {
            rows: data,
            count
        };
    };

}

export default new DeveloperRepository();