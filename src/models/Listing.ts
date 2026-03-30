import { DataTypes, Sequelize } from "sequelize";

export type ListingAttributes = {
  id: string;
  name: string;
  status?: "draft" | "published" | "archived";
  type?: "RESALE" | "OFF_PLAN" | string;
  currency?: string;
  locales_enabled?: string[] | null;
  developer_id?: string | null;
  area_id?: string | null;
  promotion_id?: string | null;
  advisors_id?: string | null;
  agent_id?: string | null;
  permit_number?: string | null;
  ded_registration_number?: string | null;
  rera_registration_number?: string | null;
  brn_number?: string | null;
  trakeshi_permit?: string | null;
  built_up_area?: number | null;
  asking_price?: number | null;
  price_per_sqft?: number | null;
  sales_date?: string | null;
  annual_net_income?: number | null;
  annual_net_yield?: number | null;
  description?: string | null;
  beds?: string | null;
  created_platform_id?: string | null;
  updated_platform_id?: string | null;
  created_at?: string | null;
  updated_at?: string | null;
  deleted_at?: string | null;
};

module.exports = (sequelize: Sequelize) => {
  let Listing = sequelize.define(
    "Listing",
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
        allowNull: false,
      },
      name: { type: DataTypes.STRING, allowNull: false },
      status: {
        type: DataTypes.ENUM("draft", "published", "archived"),
        defaultValue: "draft",
      },
      type: { type: DataTypes.ENUM("RESALE", "OFF_PLAN"), allowNull: false },
      currency: { type: DataTypes.STRING(3), allowNull: true },
      locales_enabled: { type: DataTypes.JSONB, allowNull: true }, // array of locale codes
      developer_id: {
        type: DataTypes.UUID,
        allowNull: true,
        references: { model: 'developers', key: 'id' },
        onDelete: 'RESTRICT'
      },
      area_id: {
        type: DataTypes.UUID,
        allowNull: true,
        references: { model: 'areas', key: 'id' },
        onDelete: 'CASCADE'
      },
      promotion_id: {
        type: DataTypes.UUID,
        allowNull: true,
        references: { model: 'promotions', key: 'id' },
        onDelete: 'RESTRICT'
      },
      advisors_id: {
        type: DataTypes.UUID,
        allowNull: true,
        references: { model: 'advisors', key: 'id' },
        onDelete: 'RESTRICT'
      },
      agent_id: {
        type: DataTypes.UUID,
        allowNull: true,
        references: { model: 'agents', key: 'id' },
        onDelete: 'RESTRICT'
      },
      permit_number: { type: DataTypes.STRING, allowNull: true },
      ded_registration_number: { type: DataTypes.STRING, allowNull: true },
      rera_registration_number: { type: DataTypes.STRING, allowNull: true },
      brn_number: { type: DataTypes.STRING, allowNull: true },
      trakeshi_permit: { type: DataTypes.STRING, allowNull: true },
      built_up_area: { type: DataTypes.DECIMAL(10, 2), allowNull: true },
      beds: { type: DataTypes.STRING, allowNull: true },
      asking_price: { type: DataTypes.DECIMAL(10, 2), allowNull: true },
      price_per_sqft: { type: DataTypes.DECIMAL(10, 2), allowNull: true },
      sales_date: { type: DataTypes.DATE, allowNull: true },
      annual_net_income: { type: DataTypes.DECIMAL(10, 2), allowNull: true },
      annual_net_yield: { type: DataTypes.DECIMAL(10, 2), allowNull: true },
      description: { type: DataTypes.TEXT, allowNull: true },
      created_platform_id: { type: DataTypes.UUID, allowNull: true },
      updated_platform_id: { type: DataTypes.UUID, allowNull: true },
      created_at: {
        allowNull: false,
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW,
      },
      updated_at: { allowNull: true, type: DataTypes.DATE },
      deleted_at: { allowNull: true, type: DataTypes.DATE },
    },
    {
      modelName: "Listing",
      tableName: "listings",
      createdAt: "created_at",
      updatedAt: "updated_at",
      deletedAt: "deleted_at",
      paranoid: true,
    }
  );

  (Listing as any).modelName = "Listing";

  (Listing as any).associate = (models: any) => {
    Listing.hasOne(models.ListingMedia, {
      foreignKey: "listing_id",
      as: "media",
    });
    Listing.hasOne(models.ListingFinancials, {
      foreignKey: "listing_id",
      as: "financials",
    });
    Listing.hasOne(models.ListingFees, {
      foreignKey: "listing_id",
      as: "fees",
    });
    Listing.hasOne(models.ListingClosing, {
      foreignKey: "listing_id",
      as: "closing",
    });
    Listing.hasOne(models.ListingSEO, { foreignKey: "listing_id", as: "seo" });
    Listing.hasOne(models.ResaleListingDetails, {
      foreignKey: "listing_id",
      as: "resaleDetails",
    });
    Listing.hasOne(models.OffPlanProjectDetails, {
      foreignKey: "listing_id",
      as: "offplanProject",
    });
    Listing.hasMany(models.OffPlanUnits, {
      foreignKey: "listing_id",
      as: "units",
    });
    Listing.hasOne(models.OffPlanTimeline, {
      foreignKey: "listing_id",
      as: "timeline",
    });
    Listing.hasOne(models.ListingAddress, {
      foreignKey: "listing_id",
      as: "address",
    });
    Listing.belongsTo(models.Area, {
      foreignKey: "area_id",
      as: "area",
    });
    Listing.belongsTo(models.Developer, {
      foreignKey: "developer_id",
      as: "developer",
    });
    Listing.belongsTo(models.Promotion, {
      foreignKey: "promotion_id",
      as: "promotion",
    });

    Listing.belongsTo(models.Agent, {
      foreignKey: "agent_id",
      as: "agent",
    });

  };

  return Listing;
};
