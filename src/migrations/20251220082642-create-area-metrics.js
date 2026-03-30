'use strict';
module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.createTable('area_metrics', {
            id: {
                type: Sequelize.UUID,
                defaultValue: Sequelize.UUIDV4,
                allowNull: false,
                primaryKey: true,
            },
            areaId: {
                type: Sequelize.UUID,
                allowNull: false,
                references: { model: 'area', key: 'id' },
                onDelete: 'CASCADE'
            },
            unitType: {
                type: Sequelize.STRING,
                allowNull: false
            },
            avgSellPrice: {
                type: Sequelize.DECIMAL(10, 2),
                allowNull: true
            },
            avgRentPrice: {
                type: Sequelize.DECIMAL(10, 2),
                allowNull: true
            },
            avgOccupancy: {
                type: Sequelize.DECIMAL(10, 2),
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


    },

    async down(queryInterface, Sequelize) {
        // Drop table (this will also drop enum automatically in Postgres)
        await queryInterface.dropTable('area_metrics');
    },
};
