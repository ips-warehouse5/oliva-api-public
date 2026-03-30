import { DataTypes, Sequelize } from "sequelize";

export type DeveloperAttributes = {
  id: string;
  name: string;
  email: string;
  phone?: string | null;
  description?: string | null;
  blog_url?: string | null;
  website_url?: string | null;
  profile_picture_id?: string | null;
  agent_url?: string | null;
  contact_name?: string | null;
  created_at?: string | null;
  updated_at?: string | null;
  deleted_at?: string | null;
  created_platform_id?: string | null;
  updated_platform_id?: string | null;
};

module.exports = (sequelize: Sequelize) => {
  let Developer = sequelize.define(
    "Developer",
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
      email: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      phone_number: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      description: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      blog_url: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      website_url: {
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
      agent_url: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      contact_name: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      created_platform_id: {
        type: DataTypes.UUID,
        allowNull: true,
      },
      updated_platform_id: {
        type: DataTypes.UUID,
        allowNull: true,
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
      modelName: "Developer",
      tableName: "developers",
      createdAt: "created_at",
      updatedAt: "updated_at",
      deletedAt: "deleted_at",
      paranoid: true, // enables soft deletes using deleted_at
    }
  );

  (Developer as any).modelName = "Developer";

  (Developer as any).associate = (models: any) => {
    Developer.belongsTo(models.Files, {
      foreignKey: "profile_picture_id",
      as: "profilePicture",
    });
    Developer.hasMany(models.Promotion, {
      foreignKey: "developer_id",
      as: "promotions",
    });

  };

  return Developer;
};
