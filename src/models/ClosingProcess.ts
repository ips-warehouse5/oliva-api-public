import { DataTypes, Sequelize } from "sequelize";

export type ClosingProcessAttributes = {
  id: string;
  flow_type: string;
  offer_id?: string | null;
  listing_id: string;
  buyer_id: string;
  current_phase: string;
  current_status: string;
  deadline_at?: string | null;
  metadata?: object | null;
  created_at?: string | null;
  updated_at?: string | null;
};

module.exports = (sequelize: Sequelize) => {
  const ClosingProcess = sequelize.define(
    "ClosingProcess",
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
        allowNull: false,
      },
      flow_type: {
        type: DataTypes.STRING(32),
        allowNull: false,
        defaultValue: "CASH_BUYER",
      },
      offer_id: {
        type: DataTypes.UUID,
        allowNull: true,
      },
      listing_id: {
        type: DataTypes.UUID,
        allowNull: false,
      },
      buyer_id: {
        type: DataTypes.UUID,
        allowNull: false,
      },
      current_phase: {
        type: DataTypes.STRING(64),
        allowNull: false,
      },
      current_status: {
        type: DataTypes.STRING(64),
        allowNull: false,
      },
      deadline_at: {
        type: DataTypes.DATE,
        allowNull: true,
      },
      metadata: {
        type: DataTypes.JSONB,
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
      modelName: "ClosingProcess",
      tableName: "closing_processes",
      createdAt: "created_at",
      updatedAt: "updated_at",
      paranoid: false,
      indexes: [
        { fields: ["listing_id"] },
        { fields: ["buyer_id"] },
        { fields: ["current_phase", "current_status"] },
      ],
    }
  );

  (ClosingProcess as any).modelName = "ClosingProcess";

  (ClosingProcess as any).associate = (models: any) => {
    if (models.Offer) {
      ClosingProcess.belongsTo(models.Offer, {
        foreignKey: "offer_id",
        as: "offer",
      });
    }
    if (models.Listing) {
      ClosingProcess.belongsTo(models.Listing, {
        foreignKey: "listing_id",
        as: "listing",
      });
    }
    if (models.User) {
      ClosingProcess.belongsTo(models.User, {
        foreignKey: "buyer_id",
        as: "buyer",
      });
    }
    if (models.Deposit) {
      ClosingProcess.hasMany(models.Deposit, {
        foreignKey: "closing_process_id",
        as: "deposits",
      });
    }
    // your document model is ClosingDocument (not Document)
    if (models.ClosingDocument) {
      ClosingProcess.hasMany(models.ClosingDocument, {
        foreignKey: "closing_process_id",
        as: "documents",
      });
    }
    if (models.ActionLog) {
      ClosingProcess.hasMany(models.ActionLog, {
        foreignKey: "closing_process_id",
        as: "actionLogs",
      });
    }
    if (models.AdminNote) {
      ClosingProcess.hasMany(models.AdminNote, {
        foreignKey: "closing_process_id",
        as: "adminNotes",
      });
    }
  };

  return ClosingProcess;
};
