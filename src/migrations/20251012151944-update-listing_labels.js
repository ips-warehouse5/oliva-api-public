"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    try {
      await queryInterface.removeIndex("listing_labels", ["label_key"]);
    } catch (e) {}
    const tableDesc = await queryInterface.describeTable("listing_labels");
    if (tableDesc.label_key) {
      await queryInterface.removeColumn("listing_labels", "label_key");
    }
    if (tableDesc.label_value) {
      await queryInterface.removeColumn("listing_labels", "label_value");
    }

    await queryInterface.addColumn("listing_labels", "labels", {
      type: Sequelize.JSONB,
      allowNull: false,
      defaultValue: Sequelize.literal(`'[]'::jsonb`),
    });

    if (!tableDesc.generated_at) {
      await queryInterface.addColumn("listing_labels", "generated_at", {
        type: Sequelize.DATE,
        allowNull: true,
        defaultValue: Sequelize.literal("now()"),
      });
    }

    if (!tableDesc.updated_at) {
      await queryInterface.addColumn("listing_labels", "updated_at", {
        type: Sequelize.DATE,
        allowNull: true,
      });
    }

    if (!tableDesc.deleted_at) {
      await queryInterface.addColumn("listing_labels", "deleted_at", {
        type: Sequelize.DATE,
        allowNull: true,
      });
    }
    try {
      await queryInterface.addIndex("listing_labels", ["listing_id"], {
        name: "listing_labels_listing_id_idx",
      });
    } catch (e) {}
  },

  async down(queryInterface, Sequelize) {
    try {
      await queryInterface.removeIndex(
        "listing_labels",
        "listing_labels_listing_id_idx"
      );
    } catch (e) {}

    const tableDesc = await queryInterface.describeTable("listing_labels");
    if (tableDesc.labels) {
      await queryInterface.removeColumn("listing_labels", "labels");
    }
    if (tableDesc.generated_at) {
      await queryInterface.removeColumn("listing_labels", "generated_at");
    }
    if (tableDesc.updated_at) {
      await queryInterface.removeColumn("listing_labels", "updated_at");
    }
    if (tableDesc.deleted_at) {
      await queryInterface.removeColumn("listing_labels", "deleted_at");
    }
    if (!tableDesc.label_key) {
      await queryInterface.addColumn("listing_labels", "label_key", {
        type: Sequelize.STRING,
        allowNull: false,
      });
    }
    if (!tableDesc.label_value) {
      await queryInterface.addColumn("listing_labels", "label_value", {
        type: Sequelize.STRING,
        allowNull: false,
      });
    }
    try {
      await queryInterface.addIndex("listing_labels", ["label_key"], {
        name: "listing_labels_label_key_idx",
      });
    } catch (e) {}

    try {
      await queryInterface.addIndex("listing_labels", ["listing_id"], {
        name: "listing_labels_listing_id_idx",
      });
    } catch (e) {}
  },
};
