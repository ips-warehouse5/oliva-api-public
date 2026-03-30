import { DataTypes, Sequelize } from "sequelize";

export type OffPlanPaymentPlanAttributes = {
  id?: string;
  listing_id: string;
  plan_option?: string | null;
  milestones?: { title: string }[] | null;
  percentages?: number[] | null;
  dates?: string[] | null;
  created_at?: string | null;
  updated_at?: string | null;
  deleted_at?: string | null;
};

module.exports = (sequelize: Sequelize) => {
  let OffPlanPaymentPlan = sequelize.define(
    "OffPlanPaymentPlan",
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      listing_id: { type: DataTypes.UUID, allowNull: false },
      plan_option: { type: DataTypes.STRING, allowNull: true },
      milestones: { type: DataTypes.JSONB, allowNull: true }, // array of milestone objects
      percentages: { type: DataTypes.JSONB, allowNull: true }, // array of numbers
      dates: { type: DataTypes.JSONB, allowNull: true }, // array of ISO dates
      created_at: {
        allowNull: false,
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW,
      },
      updated_at: { allowNull: true, type: DataTypes.DATE },
      deleted_at: { allowNull: true, type: DataTypes.DATE },
    },
    {
      modelName: "OffPlanPaymentPlan",
      tableName: "offplan_payment_plan",
      createdAt: "created_at",
      updatedAt: "updated_at",
      deletedAt: "deleted_at",
      paranoid: true,
    }
  );

  (OffPlanPaymentPlan as any).modelName = "OffPlanPaymentPlan";

  (OffPlanPaymentPlan as any).associate = (models: any) => {
    OffPlanPaymentPlan.belongsTo(models.Listing, {
      foreignKey: "listing_id",
      as: "listing",
    });
  };

  return OffPlanPaymentPlan;
};
