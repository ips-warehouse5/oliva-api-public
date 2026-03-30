"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("listing_financials", {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.literal("gen_random_uuid()"),
        primaryKey: true,
      },
      listing_id: { type: Sequelize.UUID, allowNull: false },
      gross_yield_pct: { type: Sequelize.DECIMAL(8, 4), allowNull: true },
      net_yield_pct: { type: Sequelize.DECIMAL(8, 4), allowNull: true },
      NOI: { type: Sequelize.DECIMAL(18, 2), allowNull: true },
      IRR_pct: { type: Sequelize.DECIMAL(8, 4), allowNull: true },
      ROI_pct: { type: Sequelize.DECIMAL(8, 4), allowNull: true },
      DSCR_ratio: { type: Sequelize.DECIMAL(10, 4), allowNull: true },
      LTV_pct: { type: Sequelize.DECIMAL(8, 4), allowNull: true },
      EMI_monthly: { type: Sequelize.DECIMAL(18, 2), allowNull: true },
      cash_flow: { type: Sequelize.DECIMAL(18, 2), allowNull: true },
      equity_multiple: { type: Sequelize.DECIMAL(10, 4), allowNull: true },
      vacancy_rate_pct: { type: Sequelize.DECIMAL(6, 4), allowNull: true },
      operating_expense_ratio_pct: {
        type: Sequelize.DECIMAL(6, 4),
        allowNull: true,
      },
      effective_interest_rate_pct: {
        type: Sequelize.DECIMAL(8, 4),
        allowNull: true,
      },
      calculation_version: { type: Sequelize.STRING, allowNull: true },
      calculated_at: { type: Sequelize.DATE, allowNull: true },
      created_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal("now()"),
      },
      updated_at: { type: Sequelize.DATE, allowNull: true },
      deleted_at: { type: Sequelize.DATE, allowNull: true },
    });
    await queryInterface.addIndex("listing_financials", ["listing_id"]);
    await queryInterface.addConstraint("listing_financials", {
      fields: ["listing_id"],
      type: "foreign key",
      name: "lf_listing_fk",
      references: { table: "listings", field: "id" },
      onDelete: "CASCADE",
      onUpdate: "CASCADE",
    });
  },
  async down(queryInterface) {
    await queryInterface.dropTable("listing_financials");
  },
};
