"use strict";

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("product_fee_kinds_lang", {
      id: {
        type: Sequelize.UUID,
        primaryKey: true,
        allowNull: false,
        defaultValue: Sequelize.UUIDV4,
      },
      fee_code: {
        type: Sequelize.STRING(50),
        allowNull: false,
        references: {
          model: "product_fee_kinds",
          key: "code",
        },
        onUpdate: "CASCADE",
        onDelete: "CASCADE",
      },
      lang_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: {
          model: "languages",
          key: "id",
        },
        onUpdate: "CASCADE",
        onDelete: "CASCADE",
      },
      display_name: {
        type: Sequelize.STRING(255),
        allowNull: false,
      },
      created_at: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.fn("NOW"),
      },
      updated_at: {
        allowNull: true,
        type: Sequelize.DATE,
      },
      deleted_at: {
        allowNull: true,
        type: Sequelize.DATE,
      },
    });

    // Add unique constraint
    await queryInterface.addConstraint("product_fee_kinds_lang", {
      fields: ["fee_code", "lang_id"],
      type: "unique",
      name: "unique_fee_code_lang",
    });

    // Add indexes
    await queryInterface.addIndex("product_fee_kinds_lang", [
      "fee_code",
      "lang_id",
    ]);
    await queryInterface.addIndex("product_fee_kinds_lang", ["fee_code"]);
    await queryInterface.addIndex("product_fee_kinds_lang", ["lang_id"]);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable("product_fee_kinds_lang");
  },
};
