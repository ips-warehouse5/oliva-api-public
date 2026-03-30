import { DataTypes, Sequelize } from "sequelize";

export type ListingSEOAttributes = {
  id?: string;
  listing_id: string;
  slug?: string | null;
  title?: string | null;
  description?: string | null;
  canonical_url?: string | null;
  schema_org?: string | null;
  created_at?: string | null;
  updated_at?: string | null;
  deleted_at?: string | null;
};

module.exports = (sequelize: Sequelize) => {
  let ListingSEO = sequelize.define(
    "ListingSEO",
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      listing_id: { type: DataTypes.UUID, allowNull: false },
      slug: { type: DataTypes.STRING, allowNull: true },
      title: { type: DataTypes.STRING, allowNull: true },
      description: { type: DataTypes.TEXT, allowNull: true },
      canonical_url: { type: DataTypes.STRING, allowNull: true },
      schema_org: { type: DataTypes.TEXT, allowNull: true },
      created_at: {
        allowNull: false,
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW,
      },
      updated_at: { allowNull: true, type: DataTypes.DATE },
      deleted_at: { allowNull: true, type: DataTypes.DATE },
    },
    {
      modelName: "ListingSEO",
      tableName: "listing_seo",
      createdAt: "created_at",
      updatedAt: "updated_at",
      deletedAt: "deleted_at",
      paranoid: true,
    }
  );

  (ListingSEO as any).modelName = "ListingSEO";

  (ListingSEO as any).associate = (models: any) => {
    ListingSEO.belongsTo(models.Listing, {
      foreignKey: "listing_id",
      as: "listing",
    });
  };

  return ListingSEO;
};
