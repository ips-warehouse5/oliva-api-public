import { db } from "../models";
import { Op, Sequelize } from "sequelize";
import BaseRepository from "./BaseRepository";

const { AreaMetric } = db;

class AreaMetricRepository extends BaseRepository<typeof AreaMetric> {
    constructor() {
        super(AreaMetric);
    }


    getAreaMetricsRecordsWithPagination = async (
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
                        Sequelize.fn("LOWER", Sequelize.col("unit_type")),
                        { [Op.like]: `%${word}%` }
                    ),
                    Sequelize.where(
                        Sequelize.cast(Sequelize.col("avg_sell_price"), "TEXT"),
                        { [Op.like]: `%${word}%` }
                    ),
                    Sequelize.where(
                        Sequelize.cast(Sequelize.col("avg_rent_price"), "TEXT"),
                        { [Op.like]: `%${word}%` }
                    ),
                    Sequelize.where(
                        Sequelize.cast(Sequelize.col("avg_occupancy"), "TEXT"),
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

        const validSortFields = ["unit_type", "avg_sell_price", "avg_rent_price", "avg_occupancy", "created_at"];
        const validSortOrders = ["ASC", "DESC"];

        const sortField = validSortFields.includes(sortBy) ? sortBy : "created_at";
        const sortDirection = validSortOrders.includes(sortOrder?.toUpperCase())
            ? sortOrder.toUpperCase()
            : "DESC";

        let order: any = [];

        if (["unit_type"].includes(sortField)) {
            order = [
                [Sequelize.fn("LOWER", Sequelize.col(sortField)), sortDirection],
                ["created_at", "DESC"] // fallback
            ];
        } else {
            order = [[sortField, sortDirection]];
        }

        const { rows, count } = await this.model.findAndCountAll({
            where: whereClause,
            order,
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
                unit_type: plain.unit_type,
                avg_sell_price: plain.avg_sell_price,
                avg_rent_price: plain.avg_rent_price,
                avg_occupancy: plain.avg_occupancy,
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

export default new AreaMetricRepository();