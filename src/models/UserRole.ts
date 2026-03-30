import { DataTypes, Sequelize } from "sequelize";

export type UserRoleAttributes = {
  id: string;
  user_id: string;
  role_id: string;
  created_at?: Date;
  updated_at?: Date;
};

module.exports = (sequelize: Sequelize) => {
  const UserRole = sequelize.define(
    "UserRole",
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
        allowNull: false,
      },
      user_id: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
          model: "users",
          key: "id",
        },
        onUpdate: "CASCADE",
        onDelete: "CASCADE",
      },
      role_id: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
          model: "roles",
          key: "id",
        },
        onUpdate: "CASCADE",
        onDelete: "CASCADE",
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
    },
    {
      modelName: "UserRole",
      tableName: "user_roles",
      createdAt: "created_at",
      updatedAt: "updated_at",
      timestamps: true,
    }
  );

  (UserRole as any).modelName = "UserRole";
  return UserRole;
};