import { DataTypes, Sequelize } from "sequelize";

export type AdminNoteAttributes = {
  id: string;
  closing_process_id: string;
  author_id: string;
  content: string;
  visibility?: "internal" | "buyer";
  created_at?: string | null;
};

module.exports = (sequelize: Sequelize) => {
  const AdminNote = sequelize.define(
    "AdminNote",
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
        allowNull: false,
      },
      closing_process_id: {
        type: DataTypes.UUID,
        allowNull: false,
      },
      author_id: {
        type: DataTypes.UUID,
        allowNull: false,
      },
      content: {
        type: DataTypes.TEXT,
        allowNull: false,
      },
      visibility: {
        type: DataTypes.ENUM("internal", "buyer"),
        allowNull: false,
        defaultValue: "internal",
      },
      created_at: {
        allowNull: false,
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW,
      },
    },
    {
      modelName: "AdminNote",
      tableName: "admin_notes",
      createdAt: "created_at",
      updatedAt: false,
      paranoid: false,
      indexes: [{ fields: ["closing_process_id"] }, { fields: ["author_id"] }],
    }
  );

  (AdminNote as any).modelName = "AdminNote";

  (AdminNote as any).associate = (models: any) => {
    AdminNote.belongsTo(models.ClosingProcess, {
      foreignKey: "closing_process_id",
      as: "closingProcess",
    });
    AdminNote.belongsTo(models.User, { foreignKey: "author_id", as: "author" });
  };

  return AdminNote;
};
