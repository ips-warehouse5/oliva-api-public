import { DataTypes, Sequelize } from "sequelize";

module.exports = (sequelize: Sequelize) => {
  const ListingAddress = sequelize.define(
    "ListingAddress",
    {
      id: {
        type: DataTypes.UUID,
        allowNull: false,
        primaryKey: true,
        defaultValue: DataTypes.UUIDV4,
      },
      listing_id: {
        type: DataTypes.UUID,
        allowNull: false,
        unique: true,
        references: {
          model: "listings",
          key: "id",
        },
      },
      address_line1: { type: DataTypes.STRING, allowNull: true },
      address_line2: { type: DataTypes.STRING, allowNull: true },
      country: { type: DataTypes.STRING, allowNull: true },
      state_province: { type: DataTypes.STRING, allowNull: true },
      city: { type: DataTypes.STRING, allowNull: true },
      district: { type: DataTypes.STRING, allowNull: true },
      postal_code: { type: DataTypes.STRING, allowNull: true },
      geo_point: { type: DataTypes.JSONB, allowNull: true },
      map_display_label: { type: DataTypes.STRING, allowNull: true },
      location_accuracy: {
        type: DataTypes.ENUM("precise", "approximate", "centroid"),
        allowNull: false,
        defaultValue: "precise",
      },
      latitude: { type: DataTypes.DECIMAL(10, 7), allowNull: true },
      longitude: { type: DataTypes.DECIMAL(10, 7), allowNull: true },
      neighborhood_id: { type: DataTypes.UUID, allowNull: true },
      created_at: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW,
      },
      updated_at: { type: DataTypes.DATE, allowNull: true },
      deleted_at: { type: DataTypes.DATE, allowNull: true },
    },
    {
      modelName: "ListingAddress",
      tableName: "listing_addresses",
      createdAt: "created_at",
      updatedAt: "updated_at",
      deletedAt: "deleted_at",
      paranoid: true,
      indexes: [{ fields: ["neighborhood_id"] }],
    }
  );

  (ListingAddress as any).modelName = "ListingAddress";

  (ListingAddress as any).associate = (models: any) => {
    // defensive: attach only if model is resolved
    if (models.Listing && typeof models.Listing === "function") {
      ListingAddress.belongsTo(models.Listing, {
        foreignKey: "listing_id",
        as: "listing",
        onDelete: "CASCADE",
      });
    } else {
      console.warn(
        "Listing model not found; skipping ListingAddress.listing association"
      );
    }

    if (models.Neighborhood && typeof models.Neighborhood === "function") {
      ListingAddress.belongsTo(models.Neighborhood, {
        foreignKey: "neighborhood_id",
        as: "neighborhood",
      });
    } else {
      console.warn(
        "Neighborhood model not found; skipping ListingAddress.neighborhood association"
      );
    }
  };

  return ListingAddress;
};
