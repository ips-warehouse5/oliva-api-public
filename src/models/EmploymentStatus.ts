import { DataTypes, Sequelize } from "sequelize";

export type EmploymentStatusAttributes = {
  id: string;
  code: string;
  label: string;
  is_active?: boolean;
  sort_order?: number;
  created_at?: string | null;
  updated_at?: string | null;
  deleted_at?: string | null;
};

module.exports = (sequelize: Sequelize) => {
  let EmploymentStatus = sequelize.define(
    "EmploymentStatus",
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
        allowNull: false,
      },
      code: {
        type: DataTypes.STRING(50),
        allowNull: false,
        unique: true,
        comment: "Machine-readable code (e.g., EMPLOYED, SELF_EMPLOYED)",
      },
      label: {
        type: DataTypes.STRING(100),
        allowNull: false,
        comment: "UI display text (e.g., Employed, Self Employed)",
      },
      is_active: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true,
        comment: "Whether this employment status is active",
      },
      sort_order: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
        comment: "Display order in dropdown",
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
        comment: "Soft delete timestamp",
      },
    },
    {
      modelName: "EmploymentStatus",
      tableName: "employment_statuses",
      createdAt: "created_at",
      updatedAt: "updated_at",
      deletedAt: "deleted_at",
      indexes: [
        {
          unique: true,
          fields: ["code"],
          name: "idx_employment_statuses_code",
        },
        {
          fields: ["is_active"],
          name: "idx_employment_statuses_is_active",
        },
        {
          fields: ["sort_order"],
          name: "idx_employment_statuses_sort_order",
        },
        {
          fields: ["deleted_at"],
          name: "idx_employment_statuses_deleted_at",
        },
      ],
    }
  );

  (EmploymentStatus as any).modelName = "EmploymentStatus";

  (EmploymentStatus as any).associate = (models: any) => {
    // Association with User model
    EmploymentStatus.hasMany(models.User, {
      foreignKey: 'employ_status_id',
      as: 'users'
    });
  };

  return EmploymentStatus;
};
