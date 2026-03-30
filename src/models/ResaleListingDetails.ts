import { DataTypes, Sequelize } from "sequelize";

export type ResaleListingDetailsAttributes = {
  id?: string;
  listing_id: string;
  country?: string | null; // Will store country UUID (keeping same field name)
  city?: string | null; // Will store city UUID (keeping same field name)
  district?: string | null;
  geo_point?: { lat: number; lng: number } | null;
  description?: string | null;
  value_proposition?: string[] | null;
  // Standardized property fields (consistent naming with offplan)
  area_sqm?: number | null; // Standardized from built_up_area
  bedrooms?: number | null; // Standardized from beds
  total_rooms?: number | null; // Already consistent
  price?: number | null; // Standardized from property_price
  price_currency?: string | null; // Already consistent
  created_at?: string | null;
  updated_at?: string | null;
  deleted_at?: string | null;
};

module.exports = (sequelize: Sequelize) => {
  let ResaleListingDetails = sequelize.define(
    "ResaleListingDetails",
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      listing_id: { type: DataTypes.UUID, allowNull: false },
      country: { type: DataTypes.UUID, allowNull: true }, // Changed to UUID - will store country ID
      city: { type: DataTypes.UUID, allowNull: true }, // Changed to UUID - will store city ID
      district: { type: DataTypes.STRING, allowNull: true },
      geo_point: { type: DataTypes.JSONB, allowNull: true }, // { lat, lng }
      description: { type: DataTypes.TEXT, allowNull: true },
      value_proposition: { type: DataTypes.JSONB, allowNull: true }, // array of strings
      // Standardized property fields (consistent naming with offplan)
      area_sqm: { type: DataTypes.DECIMAL(10, 2), allowNull: true },
      bedrooms: { type: DataTypes.INTEGER, allowNull: true },
      total_rooms: { type: DataTypes.INTEGER, allowNull: true },
      price: { type: DataTypes.DECIMAL(18, 2), allowNull: true },
      price_currency: { type: DataTypes.STRING(3), allowNull: true, defaultValue: "USD" },
      created_at: {
        allowNull: false,
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW,
      },
      updated_at: { allowNull: true, type: DataTypes.DATE },
      deleted_at: { allowNull: true, type: DataTypes.DATE },
    },
    {
      modelName: "ResaleListingDetails",
      tableName: "resale_listing_details",
      createdAt: "created_at",
      updatedAt: "updated_at",
      deletedAt: "deleted_at",
      paranoid: true,
    }
  );

  (ResaleListingDetails as any).modelName = "ResaleListingDetails";

  (ResaleListingDetails as any).associate = (models: any) => {
    ResaleListingDetails.belongsTo(models.Listing, {
      foreignKey: "listing_id",
      as: "listing",
    });

    ResaleListingDetails.belongsTo(models.Country, {
      foreignKey: "country",
      as: "countryDetails",
    });

    ResaleListingDetails.belongsTo(models.City, {
      foreignKey: "city",
      as: "cityDetails",
    });
  };

  return ResaleListingDetails;
};
