import { DataTypes, Sequelize } from "sequelize";

export type AdvisorTranslationsAttributes = {
  id: string;
  advisor_id: string;
  lang_id: string;
  name?: string | null;
  title?: string | null;
  headline_kpi?: string | null;
  bio?: string | null;
  created_at?: string | null;
  updated_at?: string | null;
};

module.exports = (sequelize: Sequelize) => {
  let AdvisorTranslations = sequelize.define(
    "AdvisorTranslations",
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
        allowNull: false,
      },
      advisor_id: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
          model: "advisors",
          key: "id",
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
      name: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      title: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      headline_kpi: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      bio: {
        type: DataTypes.TEXT,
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
    },
    {
      modelName: "AdvisorTranslations",
      tableName: "advisor_translations",
      createdAt: "created_at",
      updatedAt: "updated_at",
      timestamps: true,
      indexes: [
        {
          unique: true,
          fields: ["advisor_id", "lang_id"],
        },
        {
          fields: ["lang_id"],
        },
      ],
    }
  );

  (AdvisorTranslations as any).modelName = "AdvisorTranslations";

  (AdvisorTranslations as any).associate = (models: any) => {
    AdvisorTranslations.belongsTo(models.Advisors, {
      foreignKey: "advisor_id",
      as: "advisor",
    });

    AdvisorTranslations.belongsTo(models.Language, {
      foreignKey: "lang_id",
      as: "language",
    });
  };

  return AdvisorTranslations;
};
