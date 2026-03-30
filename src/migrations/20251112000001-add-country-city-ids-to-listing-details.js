"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    // For resale_listing_details: Drop and recreate country and city columns as UUID
    await queryInterface.removeColumn("resale_listing_details", "country");
    await queryInterface.addColumn("resale_listing_details", "country", {
      type: Sequelize.UUID,
      allowNull: true,
      comment: "Reference to countries table - stores country UUID instead of name"
    });

    await queryInterface.removeColumn("resale_listing_details", "city");
    await queryInterface.addColumn("resale_listing_details", "city", {
      type: Sequelize.UUID,
      allowNull: true,
      comment: "Reference to cities table - stores city UUID instead of name"
    });

    // For offplan_project_details: Drop and recreate country and city columns as UUID
    await queryInterface.removeColumn("offplan_project_details", "country");
    await queryInterface.addColumn("offplan_project_details", "country", {
      type: Sequelize.UUID,
      allowNull: true,
      comment: "Reference to countries table - stores country UUID instead of name"
    });

    await queryInterface.removeColumn("offplan_project_details", "city");
    await queryInterface.addColumn("offplan_project_details", "city", {
      type: Sequelize.UUID,
      allowNull: true,
      comment: "Reference to cities table - stores city UUID instead of name"
    });

    // Now add foreign key constraints
    try {
      await queryInterface.addConstraint("resale_listing_details", {
        fields: ["country"],
        type: "foreign key",
        name: "resale_listing_details_country_fkey",
        references: {
          table: "countries",
          field: "id",
        },
        onDelete: "SET NULL",
        onUpdate: "CASCADE",
      });
    } catch (e) {
      console.log("Foreign key constraint for resale country already exists or failed:", e.message);
    }

    try {
      await queryInterface.addConstraint("resale_listing_details", {
        fields: ["city"],
        type: "foreign key",
        name: "resale_listing_details_city_fkey",
        references: {
          table: "cities",
          field: "id",
        },
        onDelete: "SET NULL",
        onUpdate: "CASCADE",
      });
    } catch (e) {
      console.log("Foreign key constraint for resale city already exists or failed:", e.message);
    }

    try {
      await queryInterface.addConstraint("offplan_project_details", {
        fields: ["country"],
        type: "foreign key",
        name: "offplan_project_details_country_fkey",
        references: {
          table: "countries",
          field: "id",
        },
        onDelete: "SET NULL",
        onUpdate: "CASCADE",
      });
    } catch (e) {
      console.log("Foreign key constraint for offplan country already exists or failed:", e.message);
    }

    try {
      await queryInterface.addConstraint("offplan_project_details", {
        fields: ["city"],
        type: "foreign key",
        name: "offplan_project_details_city_fkey",
        references: {
          table: "cities",
          field: "id",
        },
        onDelete: "SET NULL",
        onUpdate: "CASCADE",
      });
    } catch (e) {
      console.log("Foreign key constraint for offplan city already exists or failed:", e.message);
    }

    // Add indexes for better query performance
    try {
      await queryInterface.addIndex("resale_listing_details", ["country"], {
        name: "resale_listing_details_country_idx",
      });
    } catch (e) {
      console.log("Index for resale country already exists or failed:", e.message);
    }

    try {
      await queryInterface.addIndex("resale_listing_details", ["city"], {
        name: "resale_listing_details_city_idx",
      });
    } catch (e) {
      console.log("Index for resale city already exists or failed:", e.message);
    }

    try {
      await queryInterface.addIndex("offplan_project_details", ["country"], {
        name: "offplan_project_details_country_idx",
      });
    } catch (e) {
      console.log("Index for offplan country already exists or failed:", e.message);
    }

    try {
      await queryInterface.addIndex("offplan_project_details", ["city"], {
        name: "offplan_project_details_city_idx",
      });
    } catch (e) {
      console.log("Index for offplan city already exists or failed:", e.message);
    }
  },

  async down(queryInterface, Sequelize) {
    // Remove foreign key constraints
    try {
      await queryInterface.removeConstraint("resale_listing_details", "resale_listing_details_country_fkey");
    } catch (e) {
      console.log("Foreign key constraint for resale country does not exist or failed to remove:", e.message);
    }

    try {
      await queryInterface.removeConstraint("resale_listing_details", "resale_listing_details_city_fkey");
    } catch (e) {
      console.log("Foreign key constraint for resale city does not exist or failed to remove:", e.message);
    }

    try {
      await queryInterface.removeConstraint("offplan_project_details", "offplan_project_details_country_fkey");
    } catch (e) {
      console.log("Foreign key constraint for offplan country does not exist or failed to remove:", e.message);
    }

    try {
      await queryInterface.removeConstraint("offplan_project_details", "offplan_project_details_city_fkey");
    } catch (e) {
      console.log("Foreign key constraint for offplan city does not exist or failed to remove:", e.message);
    }

    // Remove indexes
    try {
      await queryInterface.removeIndex("resale_listing_details", "resale_listing_details_country_idx");
    } catch (e) {
      console.log("Index for resale country does not exist or failed to remove:", e.message);
    }

    try {
      await queryInterface.removeIndex("resale_listing_details", "resale_listing_details_city_idx");
    } catch (e) {
      console.log("Index for resale city does not exist or failed to remove:", e.message);
    }

    try {
      await queryInterface.removeIndex("offplan_project_details", "offplan_project_details_country_idx");
    } catch (e) {
      console.log("Index for offplan country does not exist or failed to remove:", e.message);
    }

    try {
      await queryInterface.removeIndex("offplan_project_details", "offplan_project_details_city_idx");
    } catch (e) {
      console.log("Index for offplan city does not exist or failed to remove:", e.message);
    }

    // Change country and city fields back to STRING in resale_listing_details
    await queryInterface.changeColumn("resale_listing_details", "country", {
      type: Sequelize.STRING,
      allowNull: true,
    });

    await queryInterface.changeColumn("resale_listing_details", "city", {
      type: Sequelize.STRING,
      allowNull: true,
    });

    // Change country and city fields back to STRING in offplan_project_details
    await queryInterface.changeColumn("offplan_project_details", "country", {
      type: Sequelize.STRING,
      allowNull: true,
    });

    await queryInterface.changeColumn("offplan_project_details", "city", {
      type: Sequelize.STRING,
      allowNull: true,
    });
  },
};