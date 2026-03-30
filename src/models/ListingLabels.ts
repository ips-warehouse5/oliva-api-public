import { DataTypes, Sequelize } from "sequelize";

export type ListingLabels = {
  id?: string;
  listing_id: string;
  labels: any | null;
  rule_version?: string | null;
  generated_at?: string | null;
  created_at?: string | null;
  updated_at?: string | null;
  deleted_at?: string | null;
};

module.exports = (sequelize: Sequelize) => {
  let ListingLabels = sequelize.define(
    "ListingLabels",
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      listing_id: { type: DataTypes.UUID, allowNull: false },
      labels: { type: DataTypes.JSONB, defaultValue: [] },
      rule_version: { type: DataTypes.STRING },
      generated_at: {
        type: DataTypes.DATE,
        allowNull: true,
        defaultValue: DataTypes.NOW,
      },
      created_at: {
        allowNull: false,
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW,
      },
      updated_at: { allowNull: true, type: DataTypes.DATE },
      deleted_at: { allowNull: true, type: DataTypes.DATE },
    },
    {
      modelName: "ListingLabels",
      tableName: "listing_labels",
      createdAt: "created_at",
      updatedAt: "updated_at",
      deletedAt: "deleted_at",
      paranoid: true,
    }
  );

  (ListingLabels as any).modelName = "ListingLabels";

  (ListingLabels as any).associate = (models: any) => {
    ListingLabels.belongsTo(models.Listing, {
      foreignKey: "listing_id",
      as: "listing",
    });
  };

  return ListingLabels;
};
