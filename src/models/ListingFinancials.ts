import { DataTypes, Sequelize } from "sequelize";

export type ListingFinancialsAttributes = {
  id?: string;
  listing_id: string;
  gross_yield_pct?: number | null;
  net_yield_pct?: number | null;
  NOI?: number | null;
  IRR_pct?: number | null;
  ROI_pct?: number | null;
  DSCR_ratio?: number | null;
  LTV_pct?: number | null;
  EMI_monthly?: number | null;
  cash_flow?: number | null;
  equity_multiple?: number | null;
  vacancy_rate_pct?: number | null;
  operating_expense_ratio_pct?: number | null;
  effective_interest_rate_pct?: number | null;
  calculation_version?: string | null;
  annual_net_income?: number | null;
  total_cost_including_interest?: number | null;
  total_cash_day_one?: number | null;
  break_even_rent?: number | null;
  irr_5yr?: number | null;
  dscr?: number | null;
  cash_on_cash?: number | null;

  calculated_at?: string | null;
  created_at?: string | null;
  updated_at?: string | null;
  deleted_at?: string | null;
};

module.exports = (sequelize: Sequelize) => {
  let ListingFinancials = sequelize.define(
    "ListingFinancials",
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      listing_id: { type: DataTypes.UUID, allowNull: false },
      gross_yield_pct: { type: DataTypes.DECIMAL(8, 4), allowNull: true },
      net_yield_pct: { type: DataTypes.DECIMAL(8, 4), allowNull: true },
      NOI: { type: DataTypes.DECIMAL(18, 2), allowNull: true },
      IRR_pct: { type: DataTypes.DECIMAL(8, 4), allowNull: true },
      ROI_pct: { type: DataTypes.DECIMAL(8, 4), allowNull: true },
      DSCR_ratio: { type: DataTypes.DECIMAL(10, 4), allowNull: true },
      LTV_pct: { type: DataTypes.DECIMAL(8, 4), allowNull: true },
      EMI_monthly: { type: DataTypes.DECIMAL(18, 2), allowNull: true },
      cash_flow: { type: DataTypes.DECIMAL(18, 2), allowNull: true },
      equity_multiple: { type: DataTypes.DECIMAL(10, 4), allowNull: true },
      vacancy_rate_pct: { type: DataTypes.DECIMAL(6, 4), allowNull: true },
      operating_expense_ratio_pct: {
        type: DataTypes.DECIMAL(6, 4),
        allowNull: true,
      },
      effective_interest_rate_pct: {
        type: DataTypes.DECIMAL(8, 4),
        allowNull: true,
      },
      calculation_version: { type: DataTypes.STRING, allowNull: true },
      calculated_at: { type: DataTypes.DATE, allowNull: true },
      total_cost_including_interest: { type: DataTypes.DECIMAL(18, 2), allowNull: true },
      total_cash_day_one: { type: DataTypes.DECIMAL(18, 2), allowNull: true },
      break_even_rent: { type: DataTypes.DECIMAL(18, 2), allowNull: true },
      irr_5yr: { type: DataTypes.DECIMAL(8, 4), allowNull: true },
      dscr: { type: DataTypes.DECIMAL(10, 4), allowNull: true },
      cash_on_cash: { type: DataTypes.DECIMAL(8, 4), allowNull: true },
      annual_net_income: { type: DataTypes.DECIMAL(18, 2), allowNull: true },
      created_at: {
        allowNull: false,
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW,
      },
      updated_at: { allowNull: true, type: DataTypes.DATE },
      deleted_at: { allowNull: true, type: DataTypes.DATE },
    },
    {
      modelName: "ListingFinancials",
      tableName: "listing_financials",
      createdAt: "created_at",
      updatedAt: "updated_at",
      deletedAt: "deleted_at",
      paranoid: true,
    }
  );

  (ListingFinancials as any).modelName = "ListingFinancials";

  (ListingFinancials as any).associate = (models: any) => {
    ListingFinancials.belongsTo(models.Listing, {
      foreignKey: "listing_id",
      as: "listing",
    });
  };

  return ListingFinancials;
};
