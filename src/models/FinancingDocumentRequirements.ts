import { DataTypes, Sequelize } from "sequelize";

export type FinancingDocumentRequirementsAttributes = {
  id: string;
  financing_type: string;
  buyer_type: string;
  document_type_id: string;
  is_required?: boolean;
  quantity?: number;
  display_order?: number;
  help_text?: string | null;
  created_at?: string | null;
  updated_at?: string | null;
};

module.exports = (sequelize: Sequelize) => {
  let FinancingDocumentRequirements = sequelize.define(
    "FinancingDocumentRequirements",
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
        allowNull: false,
      },
      financing_type: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
          model: "financing_types",
          key: "id",
        },
      },
      buyer_type: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
          model: "employment_statuses",
          key: "id",
        },
      },
      document_type_id: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
          model: "document_types",
          key: "id",
        },
      },
      is_from_kyc: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
        comment: "True for docs obtained via KYC (passport, PoA)",
      },
      country_iso_code: {
        type: DataTypes.STRING(3),
        allowNull: true,
        comment: "Country-specific requirement (e.g., Emirates ID for UAE)",
      },
      lender_id: {
        type: DataTypes.UUID,
        allowNull: true,
        references: {
          model: "lenders",
          key: "id",
        },
        comment: "Lender-specific requirement override",
      },
      is_required: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      },
      quantity: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 1,
      },
      display_order: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
      },
      help_text: {
        type: DataTypes.TEXT,
        allowNull: true, //add context in here e.g. "financing_preapproval, offer, property_reservation, etc."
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
      modelName: "FinancingDocumentRequirements",
      tableName: "financing_document_requirements",
      createdAt: "created_at",
      updatedAt: "updated_at",
      timestamps: true,
      indexes: [
        {
          fields: ["financing_type", "buyer_type"],
        },
        {
          fields: ["document_type_id"],
        },
        {
          fields: ["is_required"],
        },
        {
          fields: ["display_order"],
        },
      ],
    }
  );

  (FinancingDocumentRequirements as any).modelName =
    "FinancingDocumentRequirements";

  (FinancingDocumentRequirements as any).associate = (models: any) => {
    FinancingDocumentRequirements.belongsTo(models.DocumentTypes, {
      foreignKey: "document_type_id",
      as: "documentType",
    });

    // ⬅️ New association to FinancingTypes
    FinancingDocumentRequirements.belongsTo(models.FinancingTypes, {
      foreignKey: "financing_type",
      as: "financingType",
    });

    FinancingDocumentRequirements.belongsTo(models.EmploymentStatus, {
      foreignKey: "buyer_type",
      as: "buyerType",
    });

    FinancingDocumentRequirements.hasMany(models.RequirementTranslations, {
      foreignKey: "requirement_id",
      as: "translations",
    });

    FinancingDocumentRequirements.hasMany(models.ApplicationDocuments, {
      foreignKey: "document_requirement_id",
      as: "applicationDocuments",
    });
  };

  return FinancingDocumentRequirements;
};
