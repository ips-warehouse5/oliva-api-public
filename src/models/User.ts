import { DataTypes, Sequelize } from "sequelize";

export type UserAttributes = {
  id: string;
  email: string;
  phone?: string | null;
  first_name?: string | null;
  last_name?: string | null;
  password?: string | null;
  profile_picture_id?: string | null;
  language?: string | null;
  currency?: string | null;
  country_of_residence?: string | null;
  kyc_required?: boolean;
  kyb_required?: boolean;
  employ_status_id?: string | null;
  status?: "active" | "blocked" | "pending" | "deleted"; // enum
  created_at?: string | null;
  updated_at?: string | null;
  deleted_at?: string | null;
  access_status?: boolean;
  is_onboard?: boolean;
};

module.exports = (sequelize: Sequelize) => {
  let User = sequelize.define(
    "User",
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
        allowNull: false,
      },
      email: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
      },
      phone: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      first_name: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      last_name: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      password: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      profile_picture_id: {
        type: DataTypes.UUID,
        allowNull: true,
        references: {
          model: "files",
          key: "id",
        },
        onUpdate: "CASCADE",
        onDelete: "SET NULL",
      },
      language: {
        type: DataTypes.STRING(10),
        allowNull: true,
      },
      currency: {
        type: DataTypes.STRING(3),
        allowNull: true,
      },
      country_of_residence: {
        type: DataTypes.STRING(100),
        allowNull: true,
      },
      kyc_required: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },
      kyb_required: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },
      employ_status_id: {
        type: DataTypes.UUID,
        allowNull: true,
        references: {
          model: "employment_statuses",
          key: "id",
        },
        onUpdate: "CASCADE",
        onDelete: "SET NULL",
      },
      status: {
        type: DataTypes.ENUM("active", "blocked", "pending", "deleted"),
        defaultValue: "pending",
      },
      access_status: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      },
      is_onboard: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },
      created_at: {
        allowNull: false,
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW,
      },
      updated_at: {
        allowNull: true,
        type: DataTypes.DATE,
      },
      deleted_at: {
        allowNull: true,
        type: DataTypes.DATE,
      },
    },
    {
      modelName: "User",
      tableName: "users",
      createdAt: "created_at",
      updatedAt: "updated_at",
      deletedAt: "deleted_at",
      paranoid: true, // enables soft deletes using deleted_at
    }
  );

  (User as any).modelName = "User";

  (User as any).associate = (models: any) => {
    // Example associations:
    User.hasOne(models.Profile, { foreignKey: "user_id", as: "profile" });
    // User.hasMany(models.AuthEvent, { foreignKey: "user_id" });
    // User.hasOne(models.Mfa, { foreignKey: "user_id" });

    User.hasMany(models.FinancingApplications, {
      foreignKey: "user_id",
      as: "financingApplications",
    });

    User.belongsTo(models.Files, {
      foreignKey: "profile_picture_id",
      as: "profilePicture",
    });

    User.belongsTo(models.EmploymentStatus, {
      foreignKey: "employ_status_id",
      as: "employmentStatus",
    });

    User.belongsToMany(models.Role, {
      through: "user_roles",
      foreignKey: "user_id",
      as: "roles",
    });

    User.hasMany(models.UserRegistrationEmail, {
      foreignKey: "user_id",
      as: "registrationEmails",
    });

    if (models.ScheduledRegistrationEmail) {
      User.hasMany(models.ScheduledRegistrationEmail, {
        foreignKey: "user_id",
        as: "scheduledEmails",
      });
    }
  };

  return User;
};
