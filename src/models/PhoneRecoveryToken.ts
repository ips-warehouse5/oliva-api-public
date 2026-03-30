import { DataTypes, Model, Sequelize } from "sequelize";

export type PhoneRecoveryTokenAttributes = {
  id: string;
  user_id: string;
  token_hash: string;
  expires_at: Date;
  used_at?: Date | null;
  created_at?: Date;
};

module.exports = (sequelize: Sequelize) => {
  class PhoneRecoveryToken
    extends Model<PhoneRecoveryTokenAttributes>
    implements PhoneRecoveryTokenAttributes
  {
    declare id: string;
    declare user_id: string;
    declare token_hash: string;
    declare expires_at: Date;
    declare used_at?: Date | null;
    declare created_at?: Date;
  }

  PhoneRecoveryToken.init(
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      user_id: {
        type: DataTypes.UUID,
        allowNull: false,
      },
      token_hash: {
        type: DataTypes.STRING(128),
        allowNull: false,
      },
      expires_at: {
        type: DataTypes.DATE,
        allowNull: false,
      },
      used_at: {
        type: DataTypes.DATE,
        allowNull: true,
      },
      created_at: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW,
      },
    },
    {
      sequelize,
      modelName: "PhoneRecoveryToken",
      tableName: "phone_recovery_tokens",
      timestamps: false,
    }
  );

  (PhoneRecoveryToken as any).modelName = "PhoneRecoveryToken";

  (PhoneRecoveryToken as any).associate = (models: any) => {
    PhoneRecoveryToken.belongsTo(models.User, {
      foreignKey: "user_id",
      as: "user",
    });
  };

  return PhoneRecoveryToken;
};
