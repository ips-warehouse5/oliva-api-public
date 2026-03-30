"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("offplan_project_details", {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.literal("gen_random_uuid()"),
        primaryKey: true,
      },
      listing_id: { type: Sequelize.UUID, allowNull: false },
      developer_name: { type: Sequelize.STRING, allowNull: true },
      developer_logo: { type: Sequelize.STRING, allowNull: true },
      project_name: { type: Sequelize.STRING, allowNull: true },
      description: { type: Sequelize.TEXT, allowNull: true },
      value_proposition: { type: Sequelize.JSONB, allowNull: true },
      created_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal("now()"),
      },
      updated_at: { type: Sequelize.DATE, allowNull: true },
      deleted_at: { type: Sequelize.DATE, allowNull: true },
    });
    await queryInterface.addConstraint("offplan_project_details", {
      fields: ["listing_id"],
      type: "foreign key",
      name: "oproj_listing_fk",
      references: { table: "listings", field: "id" },
      onDelete: "CASCADE",
    });
    await queryInterface.addIndex("offplan_project_details", ["listing_id"]);
  },
  async down(queryInterface) {
    await queryInterface.dropTable("offplan_project_details");
  },
};
