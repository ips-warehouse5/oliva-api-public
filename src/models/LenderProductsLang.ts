import { DataTypes, Sequelize } from "sequelize";

export type LenderProductsLangAttributes = {
  id: string;
  lender_product_id: string;
  lang_id: string;
  marketing_title?: string | null;
  marketing_bullets?: any | null;
  created_at?: string | null;
  updated_at?: string | null;
  deleted_at?: string | null;
};

module.exports = (sequelize: Sequelize) => {
  let LenderProductsLang = sequelize.define(
    "LenderProductsLang",
    {
      id: {
        type: DataTypes.UUID,
        primaryKey: true,
        allowNull: false,
        defaultValue: DataTypes.UUIDV4,
      },
      lender_product_id: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
          model: 'lender_products',
          key: 'id'
        }
      },
      lang_id: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
          model: 'languages',
          key: 'id'
        }
      },
      marketing_title: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      marketing_bullets: {
        type: DataTypes.JSONB,
        allowNull: true,
      },
      created_at: {
        allowNull: false,
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW,
      },
      updated_at: {
        allowNull: true,
        type: DataTypes.DATE,
      },
      deleted_at: {
        allowNull: true,
        type: DataTypes.DATE,
      },
    },
    {
      modelName: "LenderProductsLang",
      tableName: "lender_products_lang",
      createdAt: "created_at",
      updatedAt: "updated_at",
      deletedAt: "deleted_at",
      indexes: [
        {
          unique: true,
          fields: ['lender_product_id', 'lang_id']
        }
      ]
    }
  );

  (LenderProductsLang as any).modelName = "LenderProductsLang";

  (LenderProductsLang as any).associate = (models: any) => {
    LenderProductsLang.belongsTo(models.LenderProducts, {
      foreignKey: 'lender_product_id',
      as: 'lender_product'
    });

    LenderProductsLang.belongsTo(models.Language, {
      foreignKey: 'lang_id',
      as: 'language'
    });
  };

  return LenderProductsLang;
};