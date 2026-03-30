import { DataTypes, Sequelize } from "sequelize";

export type LendersLangAttributes = {
  id: string;
  lender_id: string;
  lang_id: string;
  name: string;
  created_at?: string | null;
  updated_at?: string | null;
  deleted_at?: string | null;
};

module.exports = (sequelize: Sequelize) => {
  let LendersLang = sequelize.define(
    "LendersLang",
    {
      id: {
        type: DataTypes.UUID,
        primaryKey: true,
        allowNull: false,
        defaultValue: DataTypes.UUIDV4,
      },
      lender_id: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
          model: 'lenders',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      },
      lang_id: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
          model: 'languages',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      },
      name: {
        type: DataTypes.TEXT,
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
      modelName: "LendersLang",
      tableName: "lenders_lang",
      createdAt: "created_at",
      updatedAt: "updated_at",
      deletedAt: "deleted_at",
      indexes: [
        {
          unique: true,
          fields: ['lender_id', 'lang_id'],
          name: 'lenders_lang_lender_id_lang_id_unique'
        }
      ]
    }
  );

  (LendersLang as any).modelName = "LendersLang";

  (LendersLang as any).associate = (models: any) => {
    LendersLang.belongsTo(models.Lenders, {
      foreignKey: 'lender_id',
      as: 'lender'
    });

    LendersLang.belongsTo(models.Language, {
      foreignKey: 'lang_id',
      as: 'language'
    });
  };

  return LendersLang;
};