'use strict';

module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.createTable('area_facilities', {
            id: {
                type: Sequelize.UUID,
                defaultValue: Sequelize.UUIDV4,
                allowNull: false,
                primaryKey: true,
            },
            areaId: {
                type: Sequelize.UUID,
                allowNull: false,
                references: { model: 'areas', key: 'id' },
                onDelete: 'CASCADE'
            },
            category: {
                type: Sequelize.STRING,
                allowNull: false,
            },
            name: {
                type: Sequelize.STRING,
                allowNull: false
            },
            description: {
                type: Sequelize.TEXT,
                allowNull: true
            },
            photo_url_id: {
                type: Sequelize.UUID,
                allowNull: true,
                references: {
                    model: "files",
                    key: "id",
                },
                onUpdate: "CASCADE",
                onDelete: "SET NULL",
            },
            distance_km: {
                type: Sequelize.DECIMAL(5, 2),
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
        await queryInterface.dropTable('area_facilities');
    },
};
