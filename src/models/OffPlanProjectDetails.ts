import { DataTypes, Sequelize } from "sequelize";

export type OffPlanProjectDetailsAttributes = {
  id?: string;
  listing_id: string;
  developer_name?: string | null;
  developer_logo?: string | null;
  project_name?: string | null;
  description?: string | null;
  value_proposition?: string[] | null;
  // Location fields (consistent with resale)
  country?: string | null; // Will store country UUID (keeping same field name)
  city?: string | null; // Will store city UUID (keeping same field name)
  district?: string | null;
  geo_point: any | null;
  // Standardized property fields (consistent naming with resale)
  area_sqm?: number | null; // Standardized from representative_area_sqm
  bedrooms?: number | null; // Standardized from representative_bedrooms
  total_rooms?: number | null; // Added for consistency with resale
  price?: number | null; // Standardized from starting_price
  price_currency?: string | null;
  created_at?: string | null;
  updated_at?: string | null;
  deleted_at?: string | null;
};

module.exports = (sequelize: Sequelize) => {
  let OffPlanProjectDetails = sequelize.define(
    "OffPlanProjectDetails",
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      listing_id: { type: DataTypes.UUID, allowNull: false },
      developer_name: { type: DataTypes.STRING, allowNull: true },
      developer_logo: { type: DataTypes.STRING, allowNull: true },
      project_name: { type: DataTypes.STRING, allowNull: true },
      description: { type: DataTypes.TEXT, allowNull: true },
      value_proposition: { type: DataTypes.JSONB, allowNull: true },
      // Location fields (consistent with resale)
      country: { type: DataTypes.UUID, allowNull: true }, // Changed to UUID - will store country ID
      city: { type: DataTypes.UUID, allowNull: true }, // Changed to UUID - will store city ID
      district: { type: DataTypes.STRING, allowNull: true },
      geo_point: { type: DataTypes.JSONB },
      // Standardized property fields (consistent naming with resale)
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
      modelName: "OffPlanProjectDetails",
      tableName: "offplan_project_details",
      createdAt: "created_at",
      updatedAt: "updated_at",
      deletedAt: "deleted_at",
      paranoid: true,
    }
  );

  (OffPlanProjectDetails as any).modelName = "OffPlanProjectDetails";

  (OffPlanProjectDetails as any).associate = (models: any) => {
    OffPlanProjectDetails.belongsTo(models.Listing, {
      foreignKey: "listing_id",
      as: "listing",
    });

    OffPlanProjectDetails.belongsTo(models.Country, {
      foreignKey: "country",
      as: "countryDetails",
    });

    OffPlanProjectDetails.belongsTo(models.City, {
      foreignKey: "city",
      as: "cityDetails",
    });
  };

  return OffPlanProjectDetails;
};
