-"use strict";

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  up: async (queryInterface, Sequelize) => {
    // Add is_from_kyc (boolean, default false, not null)
    await queryInterface.addColumn(
      "financing_document_requirements",
      "is_from_kyc",
      {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: false,
        comment: "True for docs obtained via KYC (passport, PoA)",
      }
    );

    // Add country_iso_code (CHAR(3) / STRING(3), nullable)
    await queryInterface.addColumn(
      "financing_document_requirements",
      "country_iso_code",
      {
        type: Sequelize.STRING(3),
        allowNull: true,
        comment: "Country-specific requirement (e.g., Emirates ID for UAE)",
      }
    );

    // Add lender_id (uuid, nullable) with FK to lenders(id)
    await queryInterface.addColumn(
      "financing_document_requirements",
      "lender_id",
      {
        type: Sequelize.UUID,
        allowNull: true,
        comment: "Lender-specific requirement override",
        references: {
          model: "lenders",
          key: "id",
        },
        onUpdate: "CASCADE",
        onDelete: "SET NULL",
      }
    );

    // Optional: If you want an index for lender_id, uncomment below
    // await queryInterface.addIndex("financing_document_requirements", {
    //   fields: ["lender_id"],
    //   name: "idx_fdr_lender_id",
    // });
  },

  down: async (queryInterface, Sequelize) => {
    // Optional: remove index if created
    // await queryInterface.removeIndex(
    //   "financing_document_requirements",
    //   "idx_fdr_lender_id"
    // );

    await queryInterface.removeColumn(
      "financing_document_requirements",
      "lender_id"
    );
    await queryInterface.removeColumn(
      "financing_document_requirements",
      "country_iso_code"
    );
    await queryInterface.removeColumn(
      "financing_document_requirements",
      "is_from_kyc"
    );
  },
};
