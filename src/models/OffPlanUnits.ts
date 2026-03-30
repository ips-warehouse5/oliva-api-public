import { DataTypes, Sequelize } from "sequelize";

export type OffPlanUnitsAttributes = {
  id?: string;
  listing_id: string;
  unit_code?: string | null;
  name?: string | null;
  unit_type?: string | null;
  subtype?: string | null;
  floor?: string | null;
  net_area_sqm?: number | null;
  gross_area_sqm?: number | null;
  price?: number | null;
  currency?: string | null;
  availability_status?: "available" | "reserved" | "sold" | "offmarket" | null;
  bedrooms?: number | null;
  bathrooms?: number | null;
  layout?: string | null;
  features?: string[] | null;
  images?: string[] | null;
  floorplan_url?: string | null;
  brochure_url?: string | null;
  created_at?: string | null;
  updated_at?: string | null;
  deleted_at?: string | null;
};

module.exports = (sequelize: Sequelize) => {
  let OffPlanUnits = sequelize.define(
    "OffPlanUnits",
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      listing_id: { type: DataTypes.UUID, allowNull: false },
      unit_code: { type: DataTypes.STRING, allowNull: true },
      name: { type: DataTypes.STRING, allowNull: true },
      unit_type: { type: DataTypes.STRING, allowNull: true },
      subtype: { type: DataTypes.STRING, allowNull: true },
      floor: { type: DataTypes.STRING, allowNull: true },
      net_area_sqm: { type: DataTypes.DECIMAL(10, 2), allowNull: true },
      gross_area_sqm: { type: DataTypes.DECIMAL(10, 2), allowNull: true },
      price: { type: DataTypes.DECIMAL(18, 2), allowNull: true },
      currency: { type: DataTypes.STRING(3), allowNull: true },
      availability_status: {
        type: DataTypes.ENUM("available", "reserved", "sold", "offmarket"),
        defaultValue: "available",
      },
      bedrooms: { type: DataTypes.INTEGER, allowNull: true },
      bathrooms: { type: DataTypes.INTEGER, allowNull: true },
      layout: { type: DataTypes.STRING, allowNull: true },
      features: { type: DataTypes.JSONB, allowNull: true },
      images: { type: DataTypes.JSONB, allowNull: true },
      floorplan_url: { type: DataTypes.STRING, allowNull: true },
      brochure_url: { type: DataTypes.STRING, allowNull: true },
      created_at: {
        allowNull: false,
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW,
      },
      updated_at: { allowNull: true, type: DataTypes.DATE },
      deleted_at: { allowNull: true, type: DataTypes.DATE },
    },
    {
      modelName: "OffPlanUnits",
      tableName: "offplan_units",
      createdAt: "created_at",
      updatedAt: "updated_at",
      deletedAt: "deleted_at",
      paranoid: true,
    }
  );

  (OffPlanUnits as any).modelName = "OffPlanUnits";

  (OffPlanUnits as any).associate = (models: any) => {
    OffPlanUnits.belongsTo(models.Listing, {
      foreignKey: "listing_id",
      as: "listing",
    });
  };

  return OffPlanUnits;
};
