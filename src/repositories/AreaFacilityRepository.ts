import { db } from "../models";
import { Op, Sequelize } from "sequelize";
import envs from "@/utils/envConfig";
import { getPublicS3Url } from "@/utils/s3-utils";
import BaseRepository from "./BaseRepository";

const { AreaFacility, Files } = db;

class AreaFacilityRepository extends BaseRepository<typeof AreaFacility> {
    constructor() {
        super(AreaFacility);
    }


    getAreaFacilitiesRecordsWithPagination = async (
        transaction: any,
        page: number = 1,
        limit: number = 12,
        search?: string,
        area_id?: string,
        sortBy?: string,
        sortOrder?: string
    ) => {
        const offset = (page - 1) * limit;

        const whereClause: any = {};
        if (search && search.trim() !== "") {
            const trimmedSearch = search.trim().toLowerCase();
            const normalizedSearch = trimmedSearch.replace(/\s+/g, ""); // remove spaces

            // Split by spaces for multi-word search
            const words = trimmedSearch.split(/\s+/);

            const wordConditions = words.map((word) => ({
                [Op.or]: [
                    Sequelize.where(
                        Sequelize.fn("LOWER", Sequelize.col("category")),
                        { [Op.like]: `%${word}%` }
                    ),
                    Sequelize.where(
                        Sequelize.fn("LOWER", Sequelize.col("name")),
                        { [Op.like]: `%${word}%` }
                    ),
                    Sequelize.where(
                        Sequelize.fn("LOWER", Sequelize.col("description")),
                        { [Op.like]: `%${word}%` }
                    ),

                    Sequelize.where(
                        Sequelize.cast(Sequelize.col("distance_km"), "TEXT"),
                        { [Op.like]: `%${word}%` }
                    )
                ]
            }));


            whereClause[Op.or] = [
                ...wordConditions
            ];
        }

        if (area_id) {
            whereClause.area_id = area_id;
        }

        const validSortFields = ["category", "name", "description", "distance_km", "created_at"];
        const validSortOrders = ["ASC", "DESC"];

        const sortField = validSortFields.includes(sortBy) ? sortBy : "created_at";
        const sortDirection = validSortOrders.includes(sortOrder?.toUpperCase())
            ? sortOrder.toUpperCase()
            : "DESC";

        let order: any = [];

        if (["category", "name", "description"].includes(sortField)) {
            order = [
                [Sequelize.fn("LOWER", Sequelize.col(sortField)), sortDirection],
                ["created_at", "DESC"] // fallback
            ];
        } else {
            order = [[sortField, sortDirection]];
        }


        const { rows, count } = await this.model.findAndCountAll({
            where: whereClause,
            include: [
                {
                    model: Files,
                    as: "photoUrl",
                    attributes: ["storage_uri"],
                    required: false,
                },
            ],
            order: order,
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
                area_id: plain.area_id,
                category: plain.category,
                name: plain.name,
                description: plain.description,
                photo_url: plain.photoUrl?.storage_uri ? getPublicS3Url(plain.photoUrl.storage_uri) : null,
                distance_km: plain.distance_km,
                created_at: plain.created_at,
                updated_at: plain.updated_at
            };
        });

        return {
            rows: data,
            count
        };
    };

}

export default new AreaFacilityRepository();