"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("lender_products", {
      id: {
        type: Sequelize.UUID,
        allowNull: false,
        primaryKey: true,
        defaultValue: Sequelize.UUIDV4,
      },
      lender_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: {
          model: "lenders",
          key: "id",
        },
        onUpdate: "CASCADE",
        onDelete: "CASCADE",
      },
      financing_type_id: {
        type: Sequelize.UUID,
        allowNull: true,
        references: {
          model: "financing_types",
          key: "id",
        },
        onUpdate: "CASCADE",
        onDelete: "SET NULL",
      },
      product_code: {
        type: Sequelize.TEXT,
        allowNull: true,
      },
      rate_type: {
        type: Sequelize.TEXT,
        allowNull: false,
      },
      headline_range_min_pct: {
        type: Sequelize.DECIMAL(6, 3),
        allowNull: true,
      },
      headline_range_max_pct: {
        type: Sequelize.DECIMAL(6, 3),
        allowNull: true,
      },
      min_downpayment_pct: {
        type: Sequelize.DECIMAL(6, 3),
        allowNull: true,
      },
      max_ltv_pct: {
        type: Sequelize.DECIMAL(6, 3),
        allowNull: true,
      },
      early_settlement_rules: {
        type: Sequelize.JSONB,
        allowNull: true,
      },
      // NEW fields
      employment_allowed: {
        type: Sequelize.JSONB,
        allowNull: true,
      },
      tenor_min: {
        type: Sequelize.INTEGER,
        allowNull: true,
      },
      tenor_max: {
        type: Sequelize.INTEGER,
        allowNull: true,
      },
      fees: {
        type: Sequelize.JSONB,
        allowNull: true,
      },
      label_key: {
        type: Sequelize.TEXT,
        allowNull: true,
      },
      notes_key: {
        type: Sequelize.TEXT,
        allowNull: true,
      },
      availability_state: {
        type: Sequelize.TEXT, // if strict states needed, convert to ENUM
        allowNull: true,
      },
      is_active: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      },
      created_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
      },
      updated_at: {
        type: Sequelize.DATE,
        allowNull: true,
      },
      deleted_at: {
        type: Sequelize.DATE,
        allowNull: true,
      },
    });

    // Indexes
    await queryInterface.addIndex("lender_products", {
      unique: true,
      fields: ["lender_id", "product_code"],
      where: {
        lender_id: { [Sequelize.Op.ne]: null },
        product_code: { [Sequelize.Op.ne]: null },
      },
      name: "lender_products_lender_product_code_unique",
    });

    await queryInterface.addIndex("lender_products", ["lender_id"]);
    await queryInterface.addIndex("lender_products", ["financing_type_id"]);
    await queryInterface.addIndex("lender_products", ["deleted_at"]);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable("lender_products");
    await queryInterface.sequelize.query(
      'DROP TYPE IF EXISTS "enum_lender_products_rate_type";'
    );
  },
};
