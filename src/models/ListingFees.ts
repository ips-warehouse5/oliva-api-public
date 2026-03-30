import { DataTypes, Sequelize } from "sequelize";

export type ListingFeesAttributes = {
  id?: string;
  listing_id: string;
  title_fee?: number | null;
  valuation_fee?: number | null;
  mortgage_fee?: number | null;
  brokerage_fee?: number | null;
  service_charge?: number | null;
  maintenance_fee?: number | null;
  sinking_fund?: number | null;
  insurance?: number | null;
  VAT?: number | null;
  corporate_tax?: number | null;
  exit_fee?: number | null;
  capital_gains_tax?: number | null;
  property_management_fee?: number | null;
  repairs_unkeep_reserve?: number | null;
  sinking_fund_reserve?: number | null;
  landlord_insurance?: number | null;
  vacation_period_utilities?: number | null;
  land_department_transfer_fee?: number | null;
  brokerage_intermediation_fee?: number | null;
  morgage_relesase_fee?: number | null;
  land_department_title_fee?: number | null;
  property_valuation_fee?: number | null;
  mortgage_pre_approval_fee?: number | null;
  mortgage_processing_fee?: number | null;
  mortgage_registration_fee?: number | null;
  oliva_intermediation_fee?: number | null;
  created_at?: string | null;
  updated_at?: string | null;
  deleted_at?: string | null;
};

module.exports = (sequelize: Sequelize) => {
  let ListingFees = sequelize.define(
    "ListingFees",
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      listing_id: { type: DataTypes.UUID, allowNull: false },
      title_fee: { type: DataTypes.DECIMAL(18, 2), allowNull: true },
      valuation_fee: { type: DataTypes.DECIMAL(18, 2), allowNull: true },
      mortgage_fee: { type: DataTypes.DECIMAL(18, 2), allowNull: true },
      brokerage_fee: { type: DataTypes.DECIMAL(18, 2), allowNull: true },
      service_charge: { type: DataTypes.DECIMAL(18, 2), allowNull: true },
      maintenance_fee: { type: DataTypes.DECIMAL(18, 2), allowNull: true },
      sinking_fund: { type: DataTypes.DECIMAL(18, 2), allowNull: true },
      insurance: { type: DataTypes.DECIMAL(18, 2), allowNull: true },
      VAT: { type: DataTypes.DECIMAL(8, 4), allowNull: true },
      corporate_tax: { type: DataTypes.DECIMAL(8, 4), allowNull: true },
      exit_fee: { type: DataTypes.DECIMAL(18, 2), allowNull: true },
      capital_gains_tax: { type: DataTypes.DECIMAL(18, 2), allowNull: true },
      property_management_fee: { type: DataTypes.DECIMAL(18, 2), allowNull: true },
      repairs_unkeep_reserve: { type: DataTypes.DECIMAL(18, 2), allowNull: true },
      sinking_fund_reserve: { type: DataTypes.DECIMAL(18, 2), allowNull: true },
      landlord_insurance: { type: DataTypes.DECIMAL(18, 2), allowNull: true },
      vacation_period_utilities: { type: DataTypes.DECIMAL(18, 2), allowNull: true },
      land_department_transfer_fee: { type: DataTypes.DECIMAL(18, 2), allowNull: true },
      brokerage_intermediation_fee: { type: DataTypes.DECIMAL(18, 2), allowNull: true },
      morgage_relesase_fee: { type: DataTypes.DECIMAL(18, 2), allowNull: true },
      land_department_title_fee: { type: DataTypes.DECIMAL(18, 2), allowNull: true },
      property_valuation_fee: { type: DataTypes.DECIMAL(18, 2), allowNull: true },
      mortgage_pre_approval_fee: { type: DataTypes.DECIMAL(18, 2), allowNull: true },
      mortgage_processing_fee: { type: DataTypes.DECIMAL(18, 2), allowNull: true },
      mortgage_registration_fee: { type: DataTypes.DECIMAL(18, 2), allowNull: true },
      oliva_intermediation_fee: { type: DataTypes.DECIMAL(18, 2), allowNull: true },
      created_at: {
        allowNull: false,
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW,
      },
      updated_at: { allowNull: true, type: DataTypes.DATE },
      deleted_at: { allowNull: true, type: DataTypes.DATE },
    },
    {
      modelName: "ListingFees",
      tableName: "listing_fees",
      createdAt: "created_at",
      updatedAt: "updated_at",
      deletedAt: "deleted_at",
      paranoid: true,
    }
  );

  (ListingFees as any).modelName = "ListingFees";

  (ListingFees as any).associate = (models: any) => {
    ListingFees.belongsTo(models.Listing, {
      foreignKey: "listing_id",
      as: "listing",
    });
  };

  return ListingFees;
};
