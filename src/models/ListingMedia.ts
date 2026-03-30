import { DataTypes, Sequelize } from "sequelize";

export type ListingMediaAttributes = {
  id?: string;
  listing_id: string;
  photos?: string[] | null;
  video_links?: string[] | null;
  floorplans?: string[] | null;
  investment_memo?: string | null;
  created_at?: string | null;
  updated_at?: string | null;
  deleted_at?: string | null;
};

module.exports = (sequelize: Sequelize) => {
  let ListingMedia = sequelize.define(
    "ListingMedia",
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      listing_id: { type: DataTypes.UUID, allowNull: false },
      photos: { type: DataTypes.JSONB, allowNull: true }, // array of urls
      video_links: { type: DataTypes.JSONB, allowNull: true },
      floorplans: { type: DataTypes.JSONB, allowNull: true },
      investment_memo: { type: DataTypes.JSONB, allowNull: true },
      created_at: {
        allowNull: false,
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW,
      },
      updated_at: { allowNull: true, type: DataTypes.DATE },
      deleted_at: { allowNull: true, type: DataTypes.DATE },
    },
    {
      modelName: "ListingMedia",
      tableName: "listing_media",
      createdAt: "created_at",
      updatedAt: "updated_at",
      deletedAt: "deleted_at",
      paranoid: true,
    }
  );

  (ListingMedia as any).modelName = "ListingMedia";

  (ListingMedia as any).associate = (models: any) => {
    ListingMedia.belongsTo(models.Listing, {
      foreignKey: "listing_id",
      as: "listing",
    });
  };

  return ListingMedia;
};
