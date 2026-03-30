'use strict';

module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.createTable('promotions', {
            id: {
                type: Sequelize.UUID,
                defaultValue: Sequelize.UUIDV4,
                allowNull: false,
                primaryKey: true,
            },
            code: {
                type: Sequelize.STRING,
                allowNull: false
            },
            name: {
                type: Sequelize.STRING,
                allowNull: false
            },
            developer_id: {
                type: Sequelize.UUID,
                allowNull: false,
                references: {
                    model: 'developers',
                    key: 'id'
                },
                onUpdate: 'CASCADE',
                onDelete: 'RESTRICT'
            },

            area_id: {
                type: Sequelize.UUID,
                allowNull: false,
                references: {
                    model: 'areas',
                    key: 'id'
                },
                onUpdate: 'CASCADE',
                onDelete: 'RESTRICT'
            },
            overview: Sequelize.TEXT,
            value_propositions: {
                type: Sequelize.JSONB,
                defaultValue: []
            },
            payment_plans: {
                type: Sequelize.JSONB,
                defaultValue: []
            },
            total_units: {
                type: Sequelize.INTEGER,
                allowNull: true
            },
            sales_date: {
                type: Sequelize.DATE,
                allowNull: true
            },
            city: {
                type: Sequelize.STRING,
                allowNull: true
            },
            country: {
                type: Sequelize.STRING,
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

        // Add index for better query performance
        await queryInterface.addIndex("promotions", ["name"], {
            name: "promotions_name_idx",
        });

    },

    async down(queryInterface, Sequelize) {
        // Drop table (this will also drop enum automatically in Postgres)
        await queryInterface.dropTable('areas');
    },
};
