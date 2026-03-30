"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    const tableDesc = await queryInterface.describeTable(
      "offplan_project_details"
    );

    if (!tableDesc.geo_point) {
      await queryInterface.addColumn("offplan_project_details", "geo_point", {
        type: Sequelize.JSONB,
        allowNull: true,
        defaultValue: null,
      });
    }

    try {
      await queryInterface.addIndex("offplan_project_details", ["listing_id"], {
        name: "offplan_project_details_listing_id_idx",
      });
    } catch (e) {}
  },

  async down(queryInterface, Sequelize) {
    const tableDesc = await queryInterface.describeTable(
      "offplan_project_details"
    );

    if (tableDesc.geo_point) {
      await queryInterface.removeColumn("offplan_project_details", "geo_point");
    }

    try {
      await queryInterface.removeIndex(
        "offplan_project_details",
        "offplan_project_details_listing_id_idx"
      );
    } catch (e) {}
  },
};
