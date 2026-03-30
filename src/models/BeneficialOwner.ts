import { DataTypes, Sequelize } from "sequelize";

export type BeneficialOwnerAttributes = {
  id: string;
  kyb_id: string;
  full_name: string;
  ownership_percentage: number;
  nationality?: string | null;
  date_of_birth?: Date | null;
  is_pep: boolean;
  sanctions_hit: boolean;
  adverse_media_hit: boolean;
  kyc_verification_id?: string | null;
  identification_document?: string | null;
  verification_status: "pending" | "verified" | "failed";
  notes?: string | null;
  created_at?: Date | null;
  updated_at?: Date | null;
  deleted_at?: Date | null;
};

module.exports = (sequelize: Sequelize) => {
  const BeneficialOwner = sequelize.define(
    "BeneficialOwner",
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
      full_name: {
        type: DataTypes.TEXT,
        allowNull: false,
        comment: "Ultimate Beneficial Owner (UBO) name",
      },
      ownership_percentage: {
        type: DataTypes.DECIMAL(5, 2),
        allowNull: false,
        comment: "Percentage of ownership (e.g., 25.00 for 25%)",
      },
      nationality: {
        type: DataTypes.STRING(3),
        allowNull: true,
        comment: "ISO country code",
      },
      date_of_birth: {
        type: DataTypes.DATE,
        allowNull: true,
      },
      is_pep: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
        comment: "Politically Exposed Person flag",
      },
      sanctions_hit: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
        comment: "Sanctions list match found",
      },
      adverse_media_hit: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
        comment: "Negative news/media found",
      },
      kyc_verification_id: {
        type: DataTypes.UUID,
        allowNull: true,
        references: {
          model: "kyc_verifications",
          key: "id",
        },
        comment: "Link to personal KYC if owner is also a user",
      },
      identification_document: {
        type: DataTypes.TEXT,
        allowNull: true,
        comment: "Passport/National ID number (encrypted)",
      },
      verification_status: {
        type: DataTypes.ENUM("pending", "verified", "failed"),
        allowNull: false,
        defaultValue: "pending",
      },
      notes: {
        type: DataTypes.TEXT,
        allowNull: true,
        comment: "Admin notes on verification",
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
      modelName: "BeneficialOwner",
      tableName: "beneficial_owners",
      createdAt: "created_at",
      updatedAt: "updated_at",
      deletedAt: "deleted_at",
      paranoid: true,
      indexes: [
        {
          fields: ["kyb_id"],
          name: "idx_beneficial_owners_kyb_id",
        },
        {
          fields: ["kyc_verification_id"],
          name: "idx_beneficial_owners_kyc_id",
        },
        {
          fields: ["is_pep"],
          name: "idx_beneficial_owners_is_pep",
        },
        {
          fields: ["sanctions_hit"],
          name: "idx_beneficial_owners_sanctions",
        },
        {
          fields: ["verification_status"],
          name: "idx_beneficial_owners_status",
        },
      ],
    }
  );

  (BeneficialOwner as any).modelName = "BeneficialOwner";

  (BeneficialOwner as any).associate = (models: any) => {
    BeneficialOwner.belongsTo(models.KybVerification, {
      foreignKey: "kyb_id",
      as: "kyb_verification",
    });

    BeneficialOwner.belongsTo(models.KycVerification, {
      foreignKey: "kyc_verification_id",
      as: "kyc_verification",
    });
  };

  return BeneficialOwner;
};
