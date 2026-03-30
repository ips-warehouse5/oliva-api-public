import { DataTypes, Model, Sequelize } from "sequelize";

export interface TokenBlacklistAttributes {
  token: string;
  expires_at: Date;
  created_at?: Date;
  updated_at?: Date;
}

module.exports = (sequelize: Sequelize) => {
  class TokenBlacklist
    extends Model<TokenBlacklistAttributes>
    implements TokenBlacklistAttributes
  {
    declare token: string;
    declare expires_at: Date;
    declare created_at?: Date;
    declare updated_at?: Date;
  }

  TokenBlacklist.init(
    {
      token: {
        type: DataTypes.TEXT,
        allowNull: false,
        primaryKey: true,
      },
      expires_at: {
        type: DataTypes.DATE,
        allowNull: false,
      },
      created_at: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW,
      },
      updated_at: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW,
      },
    },
    {
      sequelize,
      modelName: "TokenBlacklist",
      tableName: "token_blacklist",
      timestamps: false,
    }
  );

  (TokenBlacklist as any).modelName = "TokenBlacklist";

  return TokenBlacklist;
};
