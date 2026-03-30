"use strict";

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("mfa_entries", {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        primaryKey: true,
      },
      user_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: { model: "users", key: "id" },
        onDelete: "CASCADE",
        onUpdate: "CASCADE",
      },
      method: {
        type: Sequelize.ENUM("sms", "totp"),
        allowNull: false,
      },
      phone_e164: { type: Sequelize.STRING, allowNull: true },
      totp_secret_enc: { type: Sequelize.TEXT, allowNull: true },
      totp_nonce: { type: Sequelize.TEXT, allowNull: true },
      sms_otp: { type: Sequelize.STRING, allowNull: true },
      sms_otp_expires: { type: Sequelize.DATE, allowNull: true },
      created_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal("CURRENT_TIMESTAMP"),
      },
      updated_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal("CURRENT_TIMESTAMP"),
      },
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable("mfa_entries");
  },
};
