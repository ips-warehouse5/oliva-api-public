import { db } from "../models";
import { Op, Transaction } from "sequelize";
import BaseRepository from "./BaseRepository";
import PlatformRepository from "./PlatformRepository";
import transaction from "sequelize/types/transaction";

const { ExternalSyncPage } = db;

// Get today's start and end
const startOfToday = new Date();
startOfToday.setHours(0, 0, 0, 0);

const endOfToday = new Date();
endOfToday.setHours(23, 59, 59, 999);

class ExternalSyncPageRepository extends BaseRepository<typeof ExternalSyncPage> {
    platformId: string;
    constructor() {
        super(ExternalSyncPage);

    }


    getNextPendingPage = async (
        source: string,
        syncType: string,
        transaction?: Transaction
    ) => {
        return this.model.findOne({
            where: {
                source_name: source,
                sync_type: syncType,
                status: {
                    [Op.in]: ["pending", "failed"]
                },
                updated_at: {
                    [Op.gte]: startOfToday,
                    [Op.lte]: endOfToday
                }
            },
            order: [["page_number", "ASC"]]
        });
    };

    createPageIfNotExists = async (
        source: string,
        syncType: string,
        pageNumber: number,
        transaction?: Transaction
    ) => {
        const [page, created] = await this.model.findOrCreate({
            where: {
                source_name: source,
                sync_type: syncType,
                page_number: pageNumber
            },
            defaults: {
                status: "pending"
            },
            transaction
        });

        return { page, created };
    };

    /**
     * Mark page as in-progress
     */
    markPageInProgress = async (
        pageId: string,
        transaction?: Transaction
    ) => {
        return this.model.update(
            {
                status: "in_progress",
                started_at: new Date()
            },
            {
                where: { id: pageId },
                transaction
            }
        );
    };

    /**
     * Mark page as completed
     */
    markPageCompleted = async (
        pageId: string,
        recordsCount: number,
        transaction?: Transaction
    ) => {
        return this.model.update(
            {
                status: "completed",
                records_count: recordsCount,
                finished_at: new Date(),
                error: null
            },
            {
                where: { id: pageId },
                transaction
            }
        );
    };

    /**
     * Mark page as failed
     */
    markPageFailed = async (
        pageId: string,
        error: Error | string
    ) => {
        return this.model.update(
            {
                status: "failed",
                error: typeof error === "string" ? error : error.message,
                finished_at: new Date()
            },
            {
                where: { id: pageId }
            }
        );
    };

    /**
     * Get sync progress summary
     */
    getSyncSummary = async (
        source: string,
        syncType: string
    ) => {
        const total = await this.model.count({
            where: { source_name: source, sync_type: syncType }
        });

        const completed = await this.model.count({
            where: {
                source_name: source,
                sync_type: syncType,
                status: "completed"
            }
        });

        const failed = await this.model.count({
            where: {
                source_name: source,
                sync_type: syncType,
                status: "failed"
            }
        });

        return {
            total,
            completed,
            failed,
            pending: total - completed
        };
    };

    /**
     * Reset failed pages (useful for retry jobs)
     */
    resetFailedPages = async (
        source: string,
        syncType: string,
        transaction?: Transaction
    ) => {
        return this.model.update(
            {
                status: "pending",
                error: null,
                started_at: null,
                finished_at: null
            },
            {
                where: {
                    source_name: source,
                    sync_type: syncType,
                    status: "failed"
                },
                transaction
            }
        );
    };


    ensureInitialPageExists = async (
        source: string,
        syncType: string,
    ) => {

        const count = await this.model.count({
            where: {
                source_name: source,
                sync_type: syncType,
                updated_at: {
                    [Op.gte]: startOfToday,
                    [Op.lte]: endOfToday
                }
            },
        });


        // FIRST RUN ONLY
        if (count === 0) {
            await this.model.create({
                source_name: source,
                sync_type: syncType,
                page_number: 1,
                status: "pending"
            });
        }
    }
}

export default new ExternalSyncPageRepository();
