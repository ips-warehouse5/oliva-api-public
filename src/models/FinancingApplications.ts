import { DataTypes, Sequelize } from "sequelize";

export type ApplicationStatus = string;
export type BuyerType = string;
export type FinancingType = string;

export type FinancingApplicationsAttributes = {
  id: string;
  user_id: string;
  lender_product_id: string;
  buyer_type: BuyerType;
  financing_type: FinancingType;
  language_code?: string;
  status: ApplicationStatus;
  consent_credit_pull?: boolean;
  consent_at?: string | null;
  submitted_at?: string | null;
  decision_at?: string | null;
  notes?: string | null;
  created_at?: string | null;
  updated_at?: string | null;
  deleted_at?: string | null;
};

module.exports = (sequelize: Sequelize) => {
  let FinancingApplications = sequelize.define(
    "FinancingApplications",
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
        allowNull: false,
      },
      user_id: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
          model: "users",
          key: "id",
        },
      },
      lender_product_id: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
          model: "lender_products",
          key: "id",
        },
      },
      buyer_type: {
        type: DataTypes.TEXT,
        allowNull: false,
      },
      financing_type: {
        type: DataTypes.TEXT,
        allowNull: false,
      },
      language_code: {
        type: DataTypes.TEXT,
        allowNull: false,
        defaultValue: "en",
        references: {
          model: "languages",
          key: "code",
        },
      },
      status: {
        type: DataTypes.TEXT,
        allowNull: false,
        defaultValue: "draft",
      },
      consent_credit_pull: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },
      requires_kyc: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true,
        comment: "Whether this application requires KYC verification",
      },
      requires_kyb: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true,
        comment: "Whether this application requires KYB verification",
      },
      kyc_verified_at: {
        type: DataTypes.DATE,
        allowNull: true,
        comment: "When KYC was valid at submission time (for audit)",
      },
      kyb_verified_at: {
        type: DataTypes.DATE,
        allowNull: true,
        comment: "When KYB was valid at submission time (for audit)",
      },
      consent_at: {
        type: DataTypes.DATE,
        allowNull: true,
      },
      submitted_at: {
        type: DataTypes.DATE,
        allowNull: true,
      },
      decision_at: {
        type: DataTypes.DATE,
        allowNull: true,
      },
      notes: {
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
      modelName: "FinancingApplications",
      tableName: "financing_applications",
      createdAt: "created_at",
      updatedAt: "updated_at",
      deletedAt: "deleted_at",
      paranoid: true,
      indexes: [
        {
          fields: ["user_id", "buyer_type", "financing_type"],
        },
        {
          fields: ["language_code"],
        },
        {
          fields: ["lender_product_id"],
        },
        {
          fields: ["status"],
        },
        {
          fields: ["deleted_at"],
        },
      ],
    }
  );

  (FinancingApplications as any).modelName = "FinancingApplications";

  (FinancingApplications as any).associate = (models: any) => {
    FinancingApplications.belongsTo(models.User, {
      foreignKey: "user_id",
      as: "user",
    });

    FinancingApplications.belongsTo(models.LenderProducts, {
      foreignKey: "lender_product_id",
      as: "lenderProduct",
    });

    FinancingApplications.belongsTo(models.Language, {
      foreignKey: "language_code",
      targetKey: "code",
      as: "language",
    });

    FinancingApplications.hasMany(models.ApplicationDocuments, {
      foreignKey: "application_id",
      as: "documents",
    });
  };

  return FinancingApplications;
};
