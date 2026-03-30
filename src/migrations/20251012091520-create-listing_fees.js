"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("listing_fees", {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.literal("gen_random_uuid()"),
        primaryKey: true,
      },
      listing_id: { type: Sequelize.UUID, allowNull: false },
      title_fee: { type: Sequelize.DECIMAL(18, 2), allowNull: true },
      valuation_fee: { type: Sequelize.DECIMAL(18, 2), allowNull: true },
      mortgage_fee: { type: Sequelize.DECIMAL(18, 2), allowNull: true },
      brokerage_fee: { type: Sequelize.DECIMAL(18, 2), allowNull: true },
      service_charge: { type: Sequelize.DECIMAL(18, 2), allowNull: true },
      maintenance_fee: { type: Sequelize.DECIMAL(18, 2), allowNull: true },
      sinking_fund: { type: Sequelize.DECIMAL(18, 2), allowNull: true },
      insurance: { type: Sequelize.DECIMAL(18, 2), allowNull: true },
      VAT: { type: Sequelize.DECIMAL(8, 4), allowNull: true },
      corporate_tax: { type: Sequelize.DECIMAL(8, 4), allowNull: true },
      exit_fee: { type: Sequelize.DECIMAL(18, 2), allowNull: true },
      capital_gains_tax: { type: Sequelize.DECIMAL(18, 2), allowNull: true },
      created_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal("now()"),
      },
      updated_at: { type: Sequelize.DATE, allowNull: true },
      deleted_at: { type: Sequelize.DATE, allowNull: true },
    });
    await queryInterface.addConstraint("listing_fees", {
      fields: ["listing_id"],
      type: "foreign key",
      name: "lfees_listing_fk",
      references: { table: "listings", field: "id" },
      onDelete: "CASCADE",
    });
    await queryInterface.addIndex("listing_fees", ["listing_id"]);
  },
  async down(queryInterface) {
    await queryInterface.dropTable("listing_fees");
  },
};
