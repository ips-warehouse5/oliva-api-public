import { Model } from "sequelize";

export default class BaseRepository<T extends Model> {
    protected model: any;

    constructor(model: any) {
        this.model = model;
    }

    findOne(args = {}) {
        return this.model.findOne({ ...args });
    }

    findAll(args = {}) {
        return this.model.findAll({ ...args });
    }

    create(data: any, options = {}) {
        return this.model.create(data, options);
    }

    update(values: any, options: any) {
        return this.model.update(values, options);
    }

    delete(options: any) {
        return this.model.destroy(options);
    }
}
