import { DataTypes, Model, Sequelize } from "sequelize";

export type MFAEntryAttributes = {
  id: string;
  user_id: string;
  method: "sms" | "totp";
  phone_e164?: string | null;
  totp_secret_enc?: string | null;
  totp_nonce?: string | null;
  sms_otp?: string | null;
  sms_otp_expires?: Date | null;
  enabled?: boolean;
  created_at?: Date;
  updated_at?: Date;
};

module.exports = (sequelize: Sequelize) => {
  class MFAEntry
    extends Model<MFAEntryAttributes>
    implements MFAEntryAttributes
  {
    declare id: string;
    declare user_id: string;
    declare method: "sms" | "totp";
    declare phone_e164?: string | null;
    declare totp_secret_enc?: string | null;
    declare totp_nonce?: string | null;
    declare sms_otp?: string | null;
    declare sms_otp_expires?: Date | null;
    declare enabled?: boolean;
    declare created_at?: Date;
    declare updated_at?: Date;
  }

  MFAEntry.init(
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
      method: {
        type: DataTypes.ENUM("sms", "totp"),
        allowNull: false,
      },
      phone_e164: { type: DataTypes.STRING, allowNull: true },
      totp_secret_enc: { type: DataTypes.TEXT, allowNull: true },
      totp_nonce: { type: DataTypes.TEXT, allowNull: true },
      sms_otp: { type: DataTypes.STRING, allowNull: true },
      sms_otp_expires: { type: DataTypes.DATE, allowNull: true },
      enabled: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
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
      modelName: "MFAEntry",
      tableName: "mfa_entries",
      timestamps: false,
    }
  );

  (MFAEntry as any).modelName = "MFAEntry";

  (MFAEntry as any).associate = (models: any) => {
    MFAEntry.belongsTo(models.User, { foreignKey: "user_id", as: "user" });
  };

  return MFAEntry;
};
