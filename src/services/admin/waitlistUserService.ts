import { Op, Sequelize, Transaction } from "sequelize";
import { findOneUser, userFindAndCountAll, updateUser } from "../../repositories/UserRepository";
import { db } from "../../models";
import { createError } from "@/helpers/common";

const { Role } = db;

interface GetAllUsersParams {
    page: number;
    limit: number;
    search?: string;
    access_status?: boolean;
    sortBy?: string;
    sortOrder?: string;
}

interface GetAllUsersResponse {
    users: any[];
    pagination: {
        total: number;
        totalPages: number;
        currentPage: number;
        limit: number;
        hasNext: boolean;
        hasPrev: boolean;
    };
}


export const updateUserIsOnboardService = async (userId: string, is_onboard: boolean) => {
    const { User } = db;

    try {
        const user = await User.findByPk(userId);
        if (!user) {
            throw new Error("User not found");
        }

        user.is_onboard = is_onboard;
        await user.save();

        return user;
    } catch (error) {
        console.error("Error in updateUserIsOnboardService:", error);
        throw error;
    }
};


export const updateUserAccessStatusService = async (userId: string, access_status: boolean) => {
    const { User } = db;

    try {
        const user = await User.findByPk(userId);
        if (!user) {
            throw new Error("User not found");
        }

        user.access_status = access_status;
        await user.save();

        return user;
    } catch (error) {
        console.error("Error in updateUserAccessStatusService:", error);
        throw error;
    }
};


export const getAllUsersService = async (params: GetAllUsersParams): Promise<GetAllUsersResponse> => {
    const { page, limit, search, access_status, sortBy, sortOrder } = params;
    const offset = (page - 1) * limit;

    const whereConditions: any = {
        deleted_at: null,
    };

    // if (search && search.trim() !== "") {
    //     whereConditions.email = {
    //         [Op.iLike]: `%${search.trim()}%`
    //     };
    // }


    if (search && search.trim() !== "") {
        const trimmedSearch = search.trim().toLowerCase();
        const normalizedSearch = trimmedSearch.replace(/\s+/g, ""); // remove spaces

        // Split by spaces for multi-word search
        const words = trimmedSearch.split(/\s+/);

        // 💡 Conditions for normal first_name / last_name / email
        const wordConditions = words.map((word) => ({
            [Op.or]: [
                Sequelize.where(
                    Sequelize.fn("LOWER", Sequelize.col("first_name")),
                    { [Op.like]: `%${word}%` }
                ),
                Sequelize.where(
                    Sequelize.fn("LOWER", Sequelize.col("last_name")),
                    { [Op.like]: `%${word}%` }
                ),
                Sequelize.where(
                    Sequelize.fn("LOWER", Sequelize.col("email")),
                    { [Op.like]: `%${word}%` }
                )
            ]
        }));

        // 💡 Condition for concatenated first+last and last+first (handles rishtavadaviya or vadaviyarishta)
        const concatFirstLast = Sequelize.where(
            Sequelize.fn(
                "REPLACE",
                Sequelize.fn(
                    "LOWER",
                    Sequelize.fn("concat", Sequelize.col("first_name"), Sequelize.col("last_name"))
                ),
                " ",
                ""
            ),
            { [Op.like]: `%${normalizedSearch}%` }
        );

        const concatLastFirst = Sequelize.where(
            Sequelize.fn(
                "REPLACE",
                Sequelize.fn(
                    "LOWER",
                    Sequelize.fn("concat", Sequelize.col("last_name"), Sequelize.col("first_name"))
                ),
                " ",
                ""
            ),
            { [Op.like]: `%${normalizedSearch}%` }
        );

        whereConditions[Op.or] = [
            concatFirstLast,
            concatLastFirst,
            ...wordConditions
        ];
    }

    if (access_status !== undefined) {
        whereConditions.access_status = access_status;
    }

    // Sorting logic
    const validSortFields = ["first_name", "last_name", "email", "created_at"];
    const validSortOrders = ["ASC", "DESC"];

    const sortField = validSortFields.includes(sortBy) ? sortBy : "created_at";
    const sortDirection = validSortOrders.includes(sortOrder?.toUpperCase())
        ? sortOrder.toUpperCase()
        : "DESC";

    // Alphabetical sorting should ignore case → use LOWER() for string fields
    let order: any = [];

    if (["first_name", "last_name", "email"].includes(sortField)) {
        order = [
            [Sequelize.fn("LOWER", Sequelize.col(sortField)), sortDirection],
            ["created_at", "DESC"] // fallback
        ];
    } else {
        order = [[sortField, sortDirection]];
    }

    const result = await userFindAndCountAll({
        where: whereConditions,
        attributes: [
            "id",
            "first_name",
            "last_name",
            "email",
            "phone",
            "status",
            "access_status",
            "created_at",
            "updated_at"
        ],
        include: [
            {
                association: "roles",
                attributes: ["id", "name", "key"],
                where: {
                    key: {
                        [Op.ne]: "admin"
                    },
                    deleted_at: null
                },
                through: { attributes: [] },
                required: true
            },
            {
                association: "profilePicture",
                attributes: ["id", "original_name", "mime_type"],
                required: false
            }
        ],
        order,
        limit,
        offset,
        distinct: true
    });

    // Transform the data
    const users = result.rows.map((user: any) => {
        const userData = user.get({ plain: true });
        return {
            id: userData.id,
            first_name: userData.first_name,
            last_name: userData.last_name,
            email: userData.email,
            phone: userData.phone,
            status: userData.status,
            access_status: userData.access_status,
            created_at: userData.created_at,
            updated_at: userData.updated_at,
            profile_picture: userData.profilePicture?.key || null,
            role: userData.roles?.[0] ? {
                id: userData.roles[0].id,
                name: userData.roles[0].name,
                key: userData.roles[0].key
            } : null
        };
    });

    // pagination
    const total = result.count;
    const totalPages = Math.ceil(total / limit);
    const hasNext = page < totalPages;
    const hasPrev = page > 1;

    return {
        users,
        pagination: {
            total,
            totalPages,
            currentPage: page,
            limit,
            hasNext,
            hasPrev
        }
    };
};

export const SoftdeleteUserService = async (userId: string, status: string, transaction: Transaction) => {
    try {
        if (!userId) {
            throw createError("Valid user ID is required", "INVALID_USER_ID", 400);
        }

        const existingUser = await findOneUser({
            where: {
                id: userId,
                deleted_at: null
            },
            attributes: ["id", "first_name", "last_name", "email", "status"],
            transaction,
        });

        if (!existingUser) {
            throw createError("User not found or already blocked", "USER_NOT_FOUND", 404);
        }

        // Validate status
        const validStatuses = ['inactive', 'deleted', 'suspended', 'blocked'];
        if (!validStatuses.includes(status)) {
            throw createError("Invalid status. Must be one of: inactive, deleted, suspended, blocked", "INVALID_STATUS", 400);
        }

        // Update user with soft delete
        const [updatedRowsCount] = await updateUser(
            {
                status: status,
                deleted_at: new Date(),
                updated_at: new Date(),
            },
            {
                where: {
                    id: userId,
                    deleted_at: null
                },
                transaction,
            }
        );

        if (updatedRowsCount === 0) {
            throw createError("Failed to blocked user account", "BLOCK_FAILED", 500);
        }

        return {
            id: userId,
            message: "User account has been successfully blocked",
            deleted_at: new Date(),
            status: status,
        };
    } catch (error: any) {
        console.error("Error in SoftdeleteUserService:", error);
        throw error;
    }
};

export const getUserDataWithProfileService = async (userId: string, transaction: Transaction) => {
    try {
        if (!userId) {
            throw createError("Valid user ID is required", "INVALID_USER_ID", 400);
        }
        const user = await findOneUser({
            where: {
                id: userId,
                deleted_at: null
            },
            attributes: [
                "id",
                "first_name",
                "last_name",
                "email",
                "phone",
                "status",
                "access_status",
                "created_at",
                "updated_at"
            ],
            include: [
                {
                    association: "profile",
                    attributes: [
                        "user_id",
                        "budget_min",
                        "budget_max",
                        "monthly_limit",
                        "cities",
                        "exp_level",
                        "locale",
                        "property_type",
                        "cash_available",
                        "ltv_cap",
                        "goal",
                        "horizon",
                        "created_at",
                        "updated_at"
                    ],
                    required: false
                }
            ],
            transaction,
        });
        if (!user) {
            throw createError("User not found", "USER_NOT_FOUND", 404);
        }
        const userData = user.get({ plain: true });
        return {
            id: userData.id,
            first_name: userData.first_name,
            last_name: userData.last_name,
            email: userData.email,
            phone: userData.phone,
            status: userData.status,
            access_status: userData.access_status,
            created_at: userData.created_at,
            updated_at: userData.updated_at,
            profile: userData.profile ? {
                budget_min: userData.profile.budget_min,
                budget_max: userData.profile.budget_max,
                monthly_limit: userData.profile.monthly_limit,
                cities: userData.profile.cities,
                exp_level: userData.profile.exp_level,
                locale: userData.profile.locale,
                property_type: userData.profile.property_type,
                cash_available: userData.profile.cash_available,
                ltv_cap: userData.profile.ltv_cap,
                goal: userData.profile.goal,
                horizon: userData.profile.horizon,
                created_at: userData.profile.created_at,
                updated_at: userData.profile.updated_at,
            } : null
        };
    } catch (error: any) {
        console.error("Error in getUserDataWithProfileService:", error);
        throw error;
    }
};

export const getwaitlistUsersCountService = async (transaction: Transaction) => {
    try {
        const waitListUserCount = await db.User.count({
            include: [
                {
                    model: db.Role,
                    as: "roles",
                    where: { key: "customer" },
                    through: { attributes: [] },
                    required: true
                }
            ],
            where: { access_status: false }
        });
        return waitListUserCount;
    } catch (error) {
        console.error("Error in getUserDataWithProfileService:", error);
        throw error;
    }
}