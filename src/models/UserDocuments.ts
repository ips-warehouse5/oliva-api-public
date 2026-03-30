import { DataTypes, Sequelize, Op } from "sequelize";

export type UserDocumentAttributes = {
  id: string;
  user_id: string;
  doc_type: string;
  source: "upload" | "idenfy";
  file_id?: string | null;
  status: "verified" | "pending_review" | "expired" | "rejected";
  verified_at?: Date | null;
  verified_by?: string | null;
  expires_at?: Date | null;
  issuing_country?: string | null;
  document_number?: string | null;
  metadata_json?: any | null;
  notes?: string | null;
  instance_number?: number | null;
  rejection_reason?: string | null;
  month_year?: string | null;
  created_at?: Date | null;
  updated_at?: Date | null;
  deleted_at?: Date | null;
};

module.exports = (sequelize: Sequelize) => {
  const UserDocument = sequelize.define(
    "UserDocument",
    {
      id: {
        type: DataTypes.UUID,
        primaryKey: true,
        allowNull: false,
        defaultValue: DataTypes.UUIDV4,
      },
      user_id: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
          model: "users",
          key: "id",
        },
      },
      doc_type: {
        type: DataTypes.TEXT,
        allowNull: false,
        comment:
          "PASSPORT, PROOF_OF_ADDRESS, PAYSLIP, BANK_STATEMENT, HR_LETTER, AUDITED_FS, CPA_LETTER, TRADE_LICENSE, EMIRATES_ID, etc.",
      },
      source: {
        type: DataTypes.ENUM("upload", "idenfy"),
        allowNull: false,
        comment: "How document was obtained",
      },
      file_id: {
        type: DataTypes.UUID,
        allowNull: true,
        references: {
          model: "files",
          key: "id",
        },
        comment: "Nullable if source=idenfy and provider stores media",
      },
      status: {
        type: DataTypes.ENUM(
          "verified",
          "pending_review",
          "expired",
          "rejected"
        ),
        allowNull: false,
        defaultValue: "pending_review",
      },
      verified_at: {
        type: DataTypes.DATE,
        allowNull: true,
      },
      verified_by: {
        type: DataTypes.UUID,
        allowNull: true,
        references: {
          model: "users",
          key: "id",
        },
      },
      rejection_reason: {
        type: DataTypes.TEXT,
        allowNull: true,
        comment: "Reason for rejection",
      },
      expires_at: {
        type: DataTypes.DATE,
        allowNull: true,
        comment:
          "Validity window for time-sensitive docs (e.g., PoA, payslips)",
      },
      issuing_country: {
        type: DataTypes.TEXT,
        allowNull: true,
        comment: "For passports/national IDs",
      },
      document_number: {
        type: DataTypes.TEXT,
        allowNull: true,
        comment: "Encrypted passport/ID number for audit",
      },
      metadata_json: {
        type: DataTypes.JSONB,
        allowNull: true,
        comment: "OCR results, document details, etc.",
      },
      notes: {
        type: DataTypes.TEXT,
        allowNull: true,
        comment: "Admin notes for rejection reasons",
      },
      instance_number: {
        type: DataTypes.INTEGER,
        allowNull: true,
        comment: "Instance number for documents like payslips/bank statements",
      },
      month_year: {
        type: DataTypes.TEXT,
        allowNull: true,
        comment: "Month and year for documents like payslips/bank statements",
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
      modelName: "UserDocument",
      tableName: "user_documents",
      createdAt: "created_at",
      updatedAt: "updated_at",
      deletedAt: "deleted_at",
      paranoid: true,
      indexes: [
        {
          fields: ["user_id"],
          name: "idx_user_documents_user_id",
        },
        {
          fields: ["doc_type"],
          name: "idx_user_documents_doc_type",
        },
        {
          fields: ["status"],
          name: "idx_user_documents_status",
        },
        {
          fields: ["user_id", "doc_type", "status"],
          name: "idx_user_documents_lookup",
        },
        {
          fields: ["expires_at"],
          name: "idx_user_documents_expires_at",
          where: {
            expires_at: {
              [Op.ne]: null,
            },
          },
        },
      ],
    }
  );

  (UserDocument as any).modelName = "UserDocument";

  (UserDocument as any).associate = (models: any) => {
    UserDocument.belongsTo(models.User, {
      foreignKey: "user_id",
      as: "user",
    });

    UserDocument.belongsTo(models.Files, {
      foreignKey: "file_id",
      as: "file",
    });
  };

  return UserDocument;
};
