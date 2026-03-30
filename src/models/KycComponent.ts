import { DataTypes, Sequelize } from "sequelize";

export type KycComponentAttributes = {
  id: string;
  kyc_id: string;
  kind:
    | "document_auth"
    | "face_match"
    | "liveness"
    | "sanctions"
    | "proof_of_address"
    | "aml_check";
  status: "passed" | "failed" | "inconclusive";
  score?: number | null;
  details_json?: any | null;
  component_order?: number | null;
  failed_reason_code?: string | null;
  created_at?: Date | null;
  updated_at?: Date | null;
  deleted_at?: Date | null;
};

module.exports = (sequelize: Sequelize) => {
  const KycComponent = sequelize.define(
    "KycComponent",
    {
      id: {
        type: DataTypes.UUID,
        primaryKey: true,
        allowNull: false,
        defaultValue: DataTypes.UUIDV4,
      },
      kyc_id: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
          model: "kyc_verifications",
          key: "id",
        },
      },
      kind: {
        type: DataTypes.ENUM(
          "document_auth",
          "face_match",
          "liveness",
          "sanctions",
          "proof_of_address",
          "aml_check"
        ),
        allowNull: false,
        comment: "Type of verification check performed",
      },
      status: {
        type: DataTypes.ENUM("passed", "failed", "inconclusive"),
        allowNull: false,
      },
      score: {
        type: DataTypes.DECIMAL(5, 2),
        allowNull: true,
        comment: "Confidence score (0-100) if provided by vendor",
      },
      details_json: {
        type: DataTypes.JSONB,
        allowNull: true,
        comment: "Detailed results from provider",
      },
      component_order: {
        type: DataTypes.INTEGER,
        allowNull: true,
        comment: "Sequence order of check execution",
      },
      failed_reason_code: {
        type: DataTypes.TEXT,
        allowNull: true,
        comment: "Machine-readable failure code",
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
      modelName: "KycComponent",
      tableName: "kyc_components",
      createdAt: "created_at",
      updatedAt: "updated_at",
      deletedAt: "deleted_at",
      paranoid: true,
      indexes: [
        {
          fields: ["kyc_id"],
          name: "idx_kyc_components_kyc_id",
        },
        {
          fields: ["kind"],
          name: "idx_kyc_components_kind",
        },
        {
          fields: ["status"],
          name: "idx_kyc_components_status",
        },
      ],
    }
  );

  (KycComponent as any).modelName = "KycComponent";

  (KycComponent as any).associate = (models: any) => {
    KycComponent.belongsTo(models.KycVerification, {
      foreignKey: "kyc_id",
      as: "verification",
    });
  };

  return KycComponent;
};
