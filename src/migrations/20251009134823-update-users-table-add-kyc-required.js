"use strict";

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    // Add new profile_picture_id column
    await queryInterface.addColumn("users", "profile_picture_id", {
      type: Sequelize.UUID,
      allowNull: true,
      references: {
        model: "files",
        key: "id",
      },
      onUpdate: "CASCADE",
      onDelete: "SET NULL",
    });

    await queryInterface.addColumn("users", "language", {
      type: Sequelize.STRING,
      allowNull: true,
    });

    await queryInterface.addColumn("users", "currency", {
      type: Sequelize.STRING,
      allowNull: true,
    });

    await queryInterface.addColumn("users", "country_of_residence", {
      type: Sequelize.STRING,
      allowNull: true,
    });

    // Add index for better query performance
    await queryInterface.addIndex("users", ["profile_picture_id"], {
      name: "users_profile_picture_id_idx",
    });

    // Add kyc_required column
    await queryInterface.addColumn("users", "kyc_required", {
      type: Sequelize.BOOLEAN,
      allowNull: false,
      defaultValue: true,
    });

    // Add kyb_required column
    await queryInterface.addColumn("users", "kyb_required", {
      type: Sequelize.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    });

    // Add employ_status_id column
    await queryInterface.addColumn("users", "employ_status_id", {
      type: Sequelize.UUID,
      allowNull: true,
      references: {
        model: "employment_statuses",
        key: "id",
      },
      onUpdate: "CASCADE",
      onDelete: "SET NULL",
    });

    // Add index for employ_status_id
    await queryInterface.addIndex("users", ["employ_status_id"], {
      name: "users_employ_status_id_idx",
    });

    // Optional: Migrate existing profile_picture string data to files table if needed
    // This would require custom logic based on your current data structure

    // Remove old profile_picture column
    await queryInterface.removeColumn("users", "profile_picture");
  },

  async down(queryInterface, Sequelize) {
    // Add back the old profile_picture column
    await queryInterface.addColumn("users", "profile_picture", {
      type: Sequelize.STRING,
      allowNull: true,
    });

    // Remove employ_status_id index
    await queryInterface.removeIndex("users", "users_employ_status_id_idx");

    // Remove employ_status_id column
    await queryInterface.removeColumn("users", "employ_status_id");

    // Remove kyb_required column
    await queryInterface.removeColumn("users", "kyb_required");

    // Remove kyc_required column
    await queryInterface.removeColumn("users", "kyc_required");

    // Remove profile_picture_id index
    await queryInterface.removeIndex("users", "users_profile_picture_id_idx");

    // Remove new profile_picture_id column
    await queryInterface.removeColumn("users", "profile_picture_id");
  },
};
