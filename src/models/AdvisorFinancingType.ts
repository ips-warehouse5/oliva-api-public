import { DataTypes, Sequelize } from "sequelize";

export type AdvisorFinancingTypeAttributes = {
  id: string;
  advisor_id: string;
  financing_type_id: string;
  is_default?: boolean;
  created_at?: string | null;
  updated_at?: string | null;
  deleted_at?: string | null;
};

module.exports = (sequelize: Sequelize) => {
  let AdvisorFinancingType = sequelize.define(
    "AdvisorFinancingType",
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
      financing_type_id: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
          model: "financing_types",
          key: "id",
        },
      },
      is_default: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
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
      modelName: "AdvisorFinancingType",
      tableName: "advisor_financing_type",
      createdAt: "created_at",
      updatedAt: "updated_at",
      deletedAt: "deleted_at",
      paranoid: true,
      indexes: [
        {
          fields: ["advisor_id"],
        },
        {
          fields: ["financing_type_id"],
        },
        {
          unique: true,
          fields: ["advisor_id", "financing_type_id"],
        },
        {
          fields: ["is_default"],
        },
        {
          fields: ["deleted_at"],
        },
      ],
    }
  );

  (AdvisorFinancingType as any).modelName = "AdvisorFinancingType";

  (AdvisorFinancingType as any).associate = (models: any) => {
    AdvisorFinancingType.belongsTo(models.Advisors, {
      foreignKey: "advisor_id",
      as: "advisor",
    });

    AdvisorFinancingType.belongsTo(models.FinancingTypes, {
      foreignKey: "financing_type_id",
      as: "financingType",
    });
  };

  return AdvisorFinancingType;
};
