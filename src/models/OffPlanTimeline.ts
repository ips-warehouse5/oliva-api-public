import { DataTypes, Sequelize } from "sequelize";

export type OffPlanTimelineAttributes = {
  id?: string;
  listing_id: string;
  announce_date?: string | null;
  sales_date?: string | null;
  delivery_date?: string | null;
  created_at?: string | null;
  updated_at?: string | null;
  deleted_at?: string | null;
};

module.exports = (sequelize: Sequelize) => {
  let OffPlanTimeline = sequelize.define(
    "OffPlanTimeline",
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      listing_id: { type: DataTypes.UUID, allowNull: false },
      announce_date: { type: DataTypes.DATE, allowNull: true },
      sales_date: { type: DataTypes.DATE, allowNull: true },
      delivery_date: { type: DataTypes.DATE, allowNull: true },
      created_at: {
        allowNull: false,
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW,
      },
      updated_at: { allowNull: true, type: DataTypes.DATE },
      deleted_at: { allowNull: true, type: DataTypes.DATE },
    },
    {
      modelName: "OffPlanTimeline",
      tableName: "offplan_timeline",
      createdAt: "created_at",
      updatedAt: "updated_at",
      deletedAt: "deleted_at",
      paranoid: true,
    }
  );

  (OffPlanTimeline as any).modelName = "OffPlanTimeline";

  (OffPlanTimeline as any).associate = (models: any) => {
    OffPlanTimeline.belongsTo(models.Listing, {
      foreignKey: "listing_id",
      as: "listing",
    });
  };

  return OffPlanTimeline;
};
