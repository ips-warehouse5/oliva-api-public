"use strict";

module.exports = {
  up: async (queryInterface, Sequelize) => {
    // Add KYC tracking fields to financing_applications
    await queryInterface.addColumn(
      "financing_applications",
      "kyc_verified_at",
      {
        type: Sequelize.DATE,
        allowNull: true,
        comment: "When KYC was valid at submission time (for audit)",
      }
    );

    await queryInterface.addColumn("financing_applications", "requires_kyc", {
      type: Sequelize.BOOLEAN,
      allowNull: false,
      defaultValue: true,
      comment: "Whether this application requires KYC verification",
    });

    await queryInterface.addColumn(
      "financing_applications",
      "kyb_verified_at",
      {
        type: Sequelize.DATE,
        allowNull: true,
        comment: "When KYB was valid at submission time",
      }
    );

    await queryInterface.addColumn("financing_applications", "requires_kyb", {
      type: Sequelize.BOOLEAN,
      allowNull: false,
      defaultValue: false,
      comment: "Whether this application requires KYB verification",
    });

    await queryInterface.changeColumn(
      "financing_applications",
      "lender_product_id",
      {
        type: Sequelize.UUID,
        allowNull: true,
        references: {
          model: "lender_products",
          key: "id",
        },
        onUpdate: "CASCADE",
        onDelete: "SET NULL",
      }
    );
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.removeColumn(
      "financing_applications",
      "kyc_verified_at"
    );
    await queryInterface.removeColumn("financing_applications", "requires_kyc");

    await queryInterface.removeColumn(
      "financing_applications",
      "kyb_verified_at"
    );
    await queryInterface.removeColumn("financing_applications", "requires_kyb");

    await queryInterface.changeColumn(
      "financing_applications",
      "lender_product_id",
      {
        type: Sequelize.UUID,
        allowNull: false,
        references: {
          model: "lender_products",
          key: "id",
        },
        onUpdate: "CASCADE",
        onDelete: "CASCADE",
      }
    );
  },
};
