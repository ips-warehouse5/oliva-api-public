import { DataTypes, Sequelize } from "sequelize";

export type VirusScanStatus = 'unknown' | 'scanning' | 'clean' | 'infected';

export type FilesAttributes = {
  id: string;
  storage_uri: string;
  original_name: string;
  mime_type: string;
  size_bytes: bigint;
  sha256?: string | null;
  uploaded_by_user_id?: string | null;
  virus_scan_status?: VirusScanStatus;
  created_at?: string | null;
  updated_at?: string | null;
  deleted_at?: string | null;
};

module.exports = (sequelize: Sequelize) => {
  let Files = sequelize.define(
    "Files",
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
        allowNull: false,
      },
      storage_uri: {
        type: DataTypes.TEXT,
        allowNull: false,
      },
      original_name: {
        type: DataTypes.TEXT,
        allowNull: false,
      },
      mime_type: {
        type: DataTypes.TEXT,
        allowNull: false,
      },
      size_bytes: {
        type: DataTypes.BIGINT,
        allowNull: false,
      },
      sha256: {
        type: DataTypes.TEXT,
        allowNull: true,
        unique: true,
      },
      uploaded_by_user_id: {
        type: DataTypes.UUID,
        allowNull: true,
        references: {
          model: "User",
          key: "id",
        },
      },
      virus_scan_status: {
        type: DataTypes.ENUM('unknown', 'scanning', 'clean', 'infected'),
        allowNull: true,
        defaultValue: 'unknown',
      },
      created_at: {
        allowNull: true,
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
      modelName: "Files",
      tableName: "files",
      createdAt: "created_at",
      updatedAt: "updated_at",
      deletedAt: "deleted_at",
    }
  );

  (Files as any).modelName = "Files";

  (Files as any).associate = (models: any) => {
    Files.belongsTo(models.User, {
      foreignKey: "uploaded_by_user_id",
      as: "uploadedBy",
    });

    Files.hasMany(models.ApplicationDocuments, {
      foreignKey: "file_id",
      as: "applicationDocuments",
    });

    Files.hasOne(models.User, {
      foreignKey: "profile_picture_id",
      as: "userProfilePicture",
    });

  };

  return Files;
};