"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("offplan_payment_plan", {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.literal("gen_random_uuid()"),
        primaryKey: true,
      },
      listing_id: { type: Sequelize.UUID, allowNull: false },
      plan_option: { type: Sequelize.STRING, allowNull: true },
      milestones: { type: Sequelize.JSONB, allowNull: true },
      percentages: { type: Sequelize.JSONB, allowNull: true },
      dates: { type: Sequelize.JSONB, allowNull: true },
      created_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal("now()"),
      },
      updated_at: { type: Sequelize.DATE, allowNull: true },
      deleted_at: { type: Sequelize.DATE, allowNull: true },
    });
    await queryInterface.addConstraint("offplan_payment_plan", {
      fields: ["listing_id"],
      type: "foreign key",
      name: "opp_listing_fk",
      references: { table: "listings", field: "id" },
      onDelete: "CASCADE",
    });
    await queryInterface.addIndex("offplan_payment_plan", ["listing_id"]);
  },
  async down(queryInterface) {
    await queryInterface.dropTable("offplan_payment_plan");
  },
};
