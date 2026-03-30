import { DataTypes, Sequelize } from "sequelize";

export type ListingClosingAttributes = {
  id?: string;
  listing_id: string;
  deposit_percent?: number | null;
  deposit_amount?: number | null;
  created_at?: string | null;
  updated_at?: string | null;
  deleted_at?: string | null;
};

module.exports = (sequelize: Sequelize) => {
  let ListingClosing = sequelize.define(
    "ListingClosing",
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      listing_id: { type: DataTypes.UUID, allowNull: false },
      deposit_percent: { type: DataTypes.DECIMAL(8, 4), allowNull: true },
      deposit_amount: { type: DataTypes.DECIMAL(18, 2), allowNull: true },
      created_at: {
        allowNull: false,
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW,
      },
      updated_at: { allowNull: true, type: DataTypes.DATE },
      deleted_at: { allowNull: true, type: DataTypes.DATE },
    },
    {
      modelName: "ListingClosing",
      tableName: "listing_closing",
      createdAt: "created_at",
      updatedAt: "updated_at",
      deletedAt: "deleted_at",
      paranoid: true,
    }
  );

  (ListingClosing as any).modelName = "ListingClosing";

  (ListingClosing as any).associate = (models: any) => {
    ListingClosing.belongsTo(models.Listing, {
      foreignKey: "listing_id",
      as: "listing",
    });
  };

  return ListingClosing;
};
