import { DataTypes, Sequelize } from "sequelize";

export type ProductFeeKindLangAttributes = {
  id: string;
  fee_code: string;
  lang_id: string;
  display_name: string;
  created_at?: Date | null;
  updated_at?: Date | null;
  deleted_at?: Date | null;
};

module.exports = (sequelize: Sequelize) => {
  const ProductFeeKindLang = sequelize.define(
    "ProductFeeKindLang",
    {
      id: {
        type: DataTypes.UUID,
        primaryKey: true,
        allowNull: false,
        defaultValue: DataTypes.UUIDV4,
      },
      fee_code: {
        type: DataTypes.STRING(50),
        allowNull: false,
        references: {
          model: "product_fee_kinds",
          key: "code",
        },
      },
      lang_id: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
          model: "languages",
          key: "id",
        },
      },
      display_name: {
        type: DataTypes.STRING(255),
        allowNull: false,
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
      modelName: "ProductFeeKindLang",
      tableName: "product_fee_kinds_lang",
      createdAt: "created_at",
      updatedAt: "updated_at",
      deletedAt: "deleted_at",
      paranoid: true,
    }
  );

  (ProductFeeKindLang as any).modelName = "ProductFeeKindLang";
  (ProductFeeKindLang as any).associate = (models: any) => {
    ProductFeeKindLang.belongsTo(models.ProductFeeKind, {
      foreignKey: "fee_code",
      as: "fee_kind",
    });
    ProductFeeKindLang.belongsTo(models.Language, {
      foreignKey: "lang_id",
      as: "language",
    });
  };

  return ProductFeeKindLang;
};
