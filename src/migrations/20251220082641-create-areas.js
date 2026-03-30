'use strict';

module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.createTable('areas', {
            id: {
                type: Sequelize.UUID,
                defaultValue: Sequelize.UUIDV4,
                allowNull: false,
                primaryKey: true,
            },
            code: {
                type: Sequelize.STRING,
                unique: true,
                allowNull: false
            },
            name: {
                type: Sequelize.STRING,
                allowNull: false
            },
            description: {
                type: Sequelize.TEXT,
                allowNull: true
            },
            latitude: {
                type: Sequelize.DECIMAL(10, 7),
                allowNull: true
            },
            longitude: {
                type: Sequelize.DECIMAL(10, 7),
                allowNull: true
            },
            created_at: {
                allowNull: false,
                type: Sequelize.DATE,
                defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
            },
            updated_at: {
                allowNull: true,
                type: Sequelize.DATE,
            },
            deleted_at: {
                allowNull: true,
                type: Sequelize.DATE,
            },
        });

        // Add a unique index on email
        await queryInterface.addIndex('areas', ['code'], {
            unique: true,
            name: 'areas_code_unique',
        });

        // Add index for better query performance
        await queryInterface.addIndex("areas", ["name"], {
            name: "areas_name_idx",
        });

    },

    async down(queryInterface, Sequelize) {
        // Drop table (this will also drop enum automatically in Postgres)
        await queryInterface.dropTable('areas');
    },
};
