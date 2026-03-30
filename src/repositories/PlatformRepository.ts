import { db } from "../models";
import { Op, Transaction } from "sequelize";
import BaseRepository from "./BaseRepository";


class PlatformRepository extends BaseRepository<typeof db.Platform> {
    constructor() {
        super(db.Platform);
    }

    getPlatformByShortName(shortName: string) {
        return this.model.findOne({
            where: {
                short_name: shortName
            }
        });
    }
}

export default new PlatformRepository();