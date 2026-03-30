'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('developers', {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        allowNull: false,
        primaryKey: true,
      },
      name: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      email: {
        type: Sequelize.STRING,
        allowNull: false,
        unique: true,
      },
      phone_number: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      description: {
        type: Sequelize.TEXT,
        allowNull: true,
      },
      blog_url: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      website_url: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      profile_picture_id: {
        type: Sequelize.UUID,
        allowNull: true,
        references: {
          model: "files",
          key: "id",
        },
        onUpdate: "CASCADE",
        onDelete: "SET NULL",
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
    await queryInterface.addIndex('developers', ['email'], {
      unique: true,
      name: 'developers_email_unique',
    });

    // Add index for better query performance
    await queryInterface.addIndex("developers", ["name"], {
      name: "developers_name_idx",
    });

    // Add index for better query performance
    await queryInterface.addIndex("developers", ["profile_picture_id"], {
      name: "developers_profile_picture_id_idx",
    });
  },

  async down(queryInterface, Sequelize) {
    // Drop table (this will also drop enum automatically in Postgres)
    await queryInterface.dropTable('developers');
  },
};
