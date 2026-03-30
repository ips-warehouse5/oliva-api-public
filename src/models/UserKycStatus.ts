import { DataTypes, Sequelize } from "sequelize";

export type UserKycStatusAttributes = {
  user_id: string;
  status: 'never' | 'in_progress' | 'passed' | 'failed' | 'expired';
  last_kyc_id?: string | null;
  passed_at?: Date | null;
  expires_at?: Date | null;
  renewals_this_year: number;
  last_check_at?: Date | null;
  updated_at?: Date | null;
};

module.exports = (sequelize: Sequelize) => {
  const UserKycStatus = sequelize.define(
    "UserKycStatus",
    {
      user_id: {
        type: DataTypes.UUID,
        primaryKey: true,
        allowNull: false,
        references: {
          model: "users",
          key: "id",
        },
        comment: '1:1 relationship with users table',
      },
      status: {
        type: DataTypes.ENUM('never', 'in_progress', 'passed', 'failed', 'expired'),
        allowNull: false,
        defaultValue: 'never',
        comment: 'Denormalized current KYC status for fast gating',
      },
      last_kyc_id: {
        type: DataTypes.UUID,
        allowNull: true,
        references: {
          model: "kyc_verifications",
          key: "id",
        },
        comment: 'Most recent KYC verification attempt',
      },
      passed_at: {
        type: DataTypes.DATE,
        allowNull: true,
        comment: 'When KYC was last successfully completed',
      },
      expires_at: {
        type: DataTypes.DATE,
        allowNull: true,
        comment: '3-year expiry from passed_at',
      },
      renewals_this_year: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
        comment: 'Number of KYC renewals in current calendar year',
      },
      last_check_at: {
        type: DataTypes.DATE,
        allowNull: true,
        comment: 'Last time status was verified (for cache staleness)',
      },
      updated_at: {
        allowNull: false,
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW,
      },
    },
    {
      modelName: "UserKycStatus",
      tableName: "user_kyc_status",
      timestamps: false,
      updatedAt: "updated_at",
      indexes: [
        {
          fields: ['status'],
          name: 'idx_user_kyc_status_status',
        },
        {
          fields: ['expires_at'],
          name: 'idx_user_kyc_status_expires_at',
        },
      ],
    }
  );

  (UserKycStatus as any).modelName = "UserKycStatus";

  (UserKycStatus as any).associate = (models: any) => {
    UserKycStatus.belongsTo(models.User, {
      foreignKey: "user_id",
      as: "user",
    });

    UserKycStatus.belongsTo(models.KycVerification, {
      foreignKey: "last_kyc_id",
      as: "last_verification",
    });
  };

  // Hook to update last_check_at on any read
  (UserKycStatus as any).addHook('afterFind', (instances: any) => {
    if (!instances) return;
    
    const now = new Date();
    if (Array.isArray(instances)) {
      instances.forEach(instance => {
        if (instance) instance.last_check_at = now;
      });
    } else if (instances) {
      instances.last_check_at = now;
    }
  });

  return UserKycStatus;
};