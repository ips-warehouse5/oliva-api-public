import { DataTypes, Sequelize } from "sequelize";

export type KybComponentAttributes = {
  id: string;
  kyb_id: string;
  kind:
    | "company_registry"
    | "ubo_verification"
    | "sanctions_screening"
    | "pep_check"
    | "adverse_media"
    | "financial_health"
    | "tax_compliance";
  status: "passed" | "failed" | "inconclusive" | "requires_review";
  score?: number | null;
  details_json?: any | null;
  component_order?: number | null;
  failed_reason_code?: string | null;
  created_at?: Date | null;
  updated_at?: Date | null;
  deleted_at?: Date | null;
};

module.exports = (sequelize: Sequelize) => {
  const KybComponent = sequelize.define(
    "KybComponent",
    {
      id: {
        type: DataTypes.UUID,
        primaryKey: true,
        allowNull: false,
        defaultValue: DataTypes.UUIDV4,
      },
      kyb_id: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
          model: "kyb_verifications",
          key: "id",
        },
      },
      kind: {
        type: DataTypes.ENUM(
          "company_registry",
          "ubo_verification",
          "sanctions_screening",
          "pep_check",
          "adverse_media",
          "financial_health",
          "tax_compliance"
        ),
        allowNull: false,
        comment: "Type of business verification check",
      },
      status: {
        type: DataTypes.ENUM(
          "passed",
          "failed",
          "inconclusive",
          "requires_review"
        ),
        allowNull: false,
      },
      score: {
        type: DataTypes.DECIMAL(5, 2),
        allowNull: true,
        comment: "Risk score (0-100) if provided",
      },
      details_json: {
        type: DataTypes.JSONB,
        allowNull: true,
        comment: "Detailed check results",
      },
      component_order: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },
      failed_reason_code: {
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
      deleted_at: {
        allowNull: true,
        type: DataTypes.DATE,
      },
    },
    {
      modelName: "KybComponent",
      tableName: "kyb_components",
      createdAt: "created_at",
      updatedAt: "updated_at",
      deletedAt: "deleted_at",
      paranoid: true,
      indexes: [
        {
          fields: ["kyb_id"],
          name: "idx_kyb_components_kyb_id",
        },
        {
          fields: ["kind"],
          name: "idx_kyb_components_kind",
        },
        {
          fields: ["status"],
          name: "idx_kyb_components_status",
        },
      ],
    }
  );

  (KybComponent as any).modelName = "KybComponent";

  (KybComponent as any).associate = (models: any) => {
    KybComponent.belongsTo(models.KybVerification, {
      foreignKey: "kyb_id",
      as: "verification",
    });
  };

  return KybComponent;
};
