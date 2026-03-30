import { db } from "../models";
import { Op, Sequelize } from "sequelize";
import BaseRepository from "./BaseRepository";

const { Promotion } = db;

class PromotionRepository extends BaseRepository<typeof Promotion> {
    constructor() {
        super(Promotion);
    }


    getPromotionsRecordsWithPagination = async (
        transaction: any,
        page: number = 1,
        limit: number = 12,
        search?: string,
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
                        Sequelize.fn("LOWER", Sequelize.col("name")),
                        { [Op.like]: `%${word}%` }
                    ),
                    Sequelize.where(
                        Sequelize.cast(Sequelize.col("code"), "TEXT"),
                        { [Op.like]: `%${word}%` }
                    ),
                    Sequelize.where(
                        Sequelize.cast(Sequelize.col("overview"), "TEXT"),
                        { [Op.like]: `%${word}%` }
                    ),

                ]
            }));


            whereClause[Op.or] = [
                ...wordConditions
            ];
        }



        const validSortFields = ["name", "code", "overview", "created_at"];
        const validSortOrders = ["ASC", "DESC"];

        const sortField = validSortFields.includes(sortBy) ? sortBy : "created_at";
        const sortDirection = validSortOrders.includes(sortOrder?.toUpperCase())
            ? sortOrder.toUpperCase()
            : "DESC";

        let order: any = [];

        if (["name", "code", "overview"].includes(sortField)) {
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
                    model: db.Developer,
                    attributes: ["id", "name"],
                    as: "developer",
                },
                {
                    model: db.Area,
                    attributes: ["id", "name"],
                    as: "area",
                },
            ],
            order,
            limit,
            offset,
            distinct: true,
            col: "id",
            transaction,
        });


        const data = rows.map((promo) => {
            const plain = promo.get({ plain: true });

            return {
                id: plain.id,
                name: plain.name,
                code: plain.code,
                developer: plain.developer,
                area: plain.area,
                overview: plain.overview,
                value_propositions: plain.value_propositions,
                payment_plans: plain.payment_plans,
                total_units: plain.total_units,
                sales_date: plain.sales_date,
                city: plain.city,
                country: plain.country,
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

export default new PromotionRepository();