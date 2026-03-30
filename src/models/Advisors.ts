import { DataTypes, Sequelize } from "sequelize";

export type AdvisorsAttributes = {
  id: string;
  full_name: string;
  typical_response_sla?: string | null;
  avatar_url?: string | null;
  is_active?: boolean;
  created_at?: string | null;
  updated_at?: string | null;
  deleted_at?: string | null;
};

module.exports = (sequelize: Sequelize) => {
  let Advisors = sequelize.define(
    "Advisors",
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
        allowNull: false,
      },
      full_name: {
        type: DataTypes.TEXT,
        allowNull: false,
      },
      typical_response_sla: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      avatar_url: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      is_active: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true,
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
      modelName: "Advisors",
      tableName: "advisors",
      createdAt: "created_at",
      updatedAt: "updated_at",
      deletedAt: "deleted_at",
      paranoid: true,
      indexes: [
        {
          fields: ["is_active"],
        },
        {
          fields: ["deleted_at"],
        },
      ],
    }
  );

  (Advisors as any).modelName = "Advisors";

  (Advisors as any).associate = (models: any) => {
    Advisors.hasMany(models.AdvisorTranslations, {
      foreignKey: "advisor_id",
      as: "translations",
    });

    Advisors.hasMany(models.AdvisorFinancingType, {
      foreignKey: "advisor_id",
      as: "financingTypes",
    });
  };

  return Advisors;
};
