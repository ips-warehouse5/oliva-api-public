import { DataTypes, Sequelize } from "sequelize";

export type RoleAttributes = {
  id: string;
  name: string;
  key: string;
  created_at?: Date;
  updated_at?: Date;
  deleted_at?: Date;
};

module.exports = (sequelize: Sequelize) => {
  const Role = sequelize.define(
    "Role",
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
        allowNull: false,
      },
      name: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      key: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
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
      modelName: "Role",
      tableName: "roles",
      createdAt: "created_at",
      updatedAt: "updated_at",
      deletedAt: "deleted_at",
      paranoid: true,
    }
  );

  (Role as any).associate = (models: any) => {
    Role.belongsToMany(models.User, {
      through: "user_roles",
      foreignKey: "role_id",
      as: "users",
    });
  };

  (Role as any).modelName = "Role"; 
  return Role;
};