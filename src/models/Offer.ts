import { DataTypes, Sequelize } from "sequelize";

export type OfferAttributes = {
  id: string;
  listing_id: string;
  buyer_id: string;
  amount: string;
  currency?: string;
  status?:
    | "SUBMITTED"
    | "UNDER_REVIEW"
    | "ACCEPTED"
    | "COUNTERED"
    | "DECLINED"
    | "WITHDRAWN"
    | "EXPIRED";
  offer_metadata?: object | null;
  is_active?: boolean;
  created_at?: string | null;
  updated_at?: string | null;
};

module.exports = (sequelize: Sequelize) => {
  const Offer = sequelize.define(
    "Offer",
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
        allowNull: false,
      },
      listing_id: {
        type: DataTypes.UUID,
        allowNull: false,
      },
      buyer_id: {
        type: DataTypes.UUID,
        allowNull: false,
      },
      amount: {
        type: DataTypes.DECIMAL(18, 2),
        allowNull: false,
      },
      currency: {
        type: DataTypes.STRING(8),
        allowNull: false,
        defaultValue: "USD",
      },
      status: {
        type: DataTypes.ENUM(
          "SUBMITTED",
          "UNDER_REVIEW",
          "ACCEPTED",
          "COUNTERED",
          "DECLINED",
          "WITHDRAWN",
          "EXPIRED"
        ),
        allowNull: false,
        defaultValue: "SUBMITTED",
      },
      offer_metadata: {
        type: DataTypes.JSONB,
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
    },
    {
      modelName: "Offer",
      tableName: "offers",
      createdAt: "created_at",
      updatedAt: "updated_at",
      paranoid: false,
      indexes: [
        { fields: ["listing_id"] },
        { fields: ["buyer_id"] },
        { fields: ["status"] },
      ],
    }
  );

  (Offer as any).modelName = "Offer";

  (Offer as any).associate = (models: any) => {
    Offer.belongsTo(models.Listing, {
      foreignKey: "listing_id",
      as: "listing",
    });
    Offer.belongsTo(models.User, { foreignKey: "buyer_id", as: "buyer" });
    Offer.hasOne(models.ClosingProcess, {
      foreignKey: "offer_id",
      as: "closingProcess",
    });
  };

  return Offer;
};
