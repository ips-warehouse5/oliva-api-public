import { DataTypes, Sequelize, Model, Optional, INTEGER } from "sequelize";

export type ProfileAttributes = {
  user_id: string;
  budget_min?: number | null;
  budget_max?: number | null;
  monthly_limit?: number | null;
  cities?: any; // JSONB for array of strings (cities/markets)
  exp_level?: string | null;
  locale?: string | null;
  created_at?: Date | null;
  updated_at?: Date | null;
  property_type?: string | null;
  cash_available?: number | null;
  ltv_cap?: number | null;
  goal?: number | null;
  horizon?: string | null;
};

// Optional fields for creation
export type ProfileCreationAttributes = Optional<
  ProfileAttributes,
  | "budget_min"
  | "budget_max"
  | "monthly_limit"
  | "cities"
  | "exp_level"
  | "locale"
  | "created_at"
  | "updated_at"
  | "property_type"
  | "cash_available"
  | "ltv_cap"
  | "goal"
  | "horizon"
>;

module.exports = (sequelize: Sequelize) => {
  const Profile = sequelize.define<
    Model<ProfileAttributes, ProfileCreationAttributes>
  >(
    "Profile",
    {
      user_id: {
        type: DataTypes.UUID,
        primaryKey: true,
        allowNull: false,
        references: {
          model: "users",
          key: "id",
        },
        onDelete: "CASCADE",
      },
      budget_min: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },
      budget_max: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },
      monthly_limit: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },
      cities: {
        type: DataTypes.JSONB,
        allowNull: true,
        defaultValue: [],
      },
      exp_level: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      locale: {
        type: DataTypes.STRING(5),
        allowNull: true,
      },
      created_at: {
        allowNull: false,
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW,
      },
      updated_at: {
        allowNull: false,
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW,
      },
      property_type: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      cash_available: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },
      ltv_cap: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },
      goal: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },
      horizon: {
        type: DataTypes.STRING,
        allowNull: true,
      },
    },
    {
      tableName: "profiles",
      modelName: "Profile",
      underscored: true,
      timestamps: true,
      createdAt: "created_at",
      updatedAt: "updated_at",
    }
  );

  (Profile as any).modelName = "Profile";

  (Profile as any).associate = (models: any) => {
    Profile.belongsTo(models.User, {
      foreignKey: "user_id",
      as: "user",
    });
  };

  return Profile;
};
