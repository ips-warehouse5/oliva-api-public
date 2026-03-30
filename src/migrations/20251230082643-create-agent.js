'use strict';
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('agents', {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        allowNull: false,
        primaryKey: true,
      },
      name: {
        type: Sequelize.STRING
      },
      status: {
        type: Sequelize.ENUM('active', 'inactive'),
        allowNull: true
      },
      profile_url_id: {
        type: Sequelize.UUID,
        allowNull: true,
        references: {
          model: "files",
          key: "id",
        },
        onUpdate: "CASCADE",
        onDelete: "SET NULL",
      },
      country: {
        type: Sequelize.STRING,
        allowNull: true
      },
      languages: {
        type: Sequelize.JSONB,
        allowNull: true
      },
      area_ids: {
        type: Sequelize.JSONB,
        allowNull: true
      },
      developer_ids: {
        type: Sequelize.JSONB,
        allowNull: true
      },
      promotion_ids: {
        type: Sequelize.JSONB,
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

    await queryInterface.addIndex('agents', ['name'], {
      name: 'agents_name_idx',
    });
  },
  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('agents');
  }
};