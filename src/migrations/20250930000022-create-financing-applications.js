"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("financing_applications", {
      id: {
        type: Sequelize.UUID,
        allowNull: false,
        primaryKey: true,
        defaultValue: Sequelize.UUIDV4,
      },
      user_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: {
          model: "users",
          key: "id",
        },
        onUpdate: "CASCADE",
        onDelete: "CASCADE",
      },
      lender_product_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: {
          model: "lender_products",
          key: "id",
        },
        onUpdate: "CASCADE",
        onDelete: "CASCADE",
      },
      buyer_type: {
        type: Sequelize.TEXT,
        allowNull: false,
      },
      financing_type: {
        type: Sequelize.TEXT,
        allowNull: false,
      },
      language_code: {
        type: Sequelize.TEXT,
        allowNull: false,
        defaultValue: 'en',
        references: {
          model: "languages",
          key: "code",
        },
        onUpdate: "CASCADE",
        onDelete: "RESTRICT",
      },
      status: {
        type: Sequelize.ENUM('draft', 'submitted', 'under_review', 'approved', 'rejected'),
        allowNull: false,
        defaultValue: 'draft',
      },
      consent_credit_pull: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },
      consent_at: {
        type: Sequelize.DATE,
        allowNull: true,
      },
      submitted_at: {
        type: Sequelize.DATE,
        allowNull: true,
      },
      decision_at: {
        type: Sequelize.DATE,
        allowNull: true,
      },
      notes: {
        type: Sequelize.TEXT,
        allowNull: true,
      },
      created_at: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.NOW,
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

    // Add indexes
    await queryInterface.addIndex("financing_applications", ["user_id", "buyer_type", "financing_type"], {
      name: "idx_financing_applications_user_buyer_financing",
    });

    await queryInterface.addIndex("financing_applications", ["language_code"], {
      name: "idx_financing_applications_language_code",
    });

    await queryInterface.addIndex("financing_applications", ["lender_product_id"], {
      name: "idx_financing_applications_lender_product_id",
    });

    await queryInterface.addIndex("financing_applications", ["status"], {
      name: "idx_financing_applications_status",
    });

    await queryInterface.addIndex("financing_applications", ["deleted_at"], {
      name: "idx_financing_applications_deleted_at",
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable("financing_applications");
  },
};