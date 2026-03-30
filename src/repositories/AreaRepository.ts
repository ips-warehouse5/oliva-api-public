import { db } from "../models";
import { Op } from "sequelize";
import BaseRepository from "./BaseRepository";

const { Area } = db;

class AreaRepository extends BaseRepository<typeof Area> {
    constructor() {
        super(Area);
    }

    getAreasRecordsWithPagination = async (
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
                code: plain.code,
                description: plain.description,
                latitude: plain.latitude,
                longitude: plain.longitude,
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

export default new AreaRepository();