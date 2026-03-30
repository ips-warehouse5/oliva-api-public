import { DataTypes, Sequelize } from "sequelize";

module.exports = (sequelize: Sequelize) => {
  const Inventory = sequelize.define(
    "Inventory",
    {
      listing_id: {
        type: DataTypes.UUID,
        primaryKey: true,
        defaultValue: DataTypes.UUIDV4,
      },
      project_name: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      market: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      typology: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      price: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      yield_min: {
        type: DataTypes.FLOAT,
        allowNull: true,
      },
      yield_max: {
        type: DataTypes.FLOAT,
        allowNull: true,
      },
      status: {
        type: DataTypes.STRING,
        defaultValue: "available",
      },
      updated_at: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW,
      },
    },
    {
      tableName: "inventory",
      modelName: "Inventory",
      timestamps: false,
    }
  );

  (Inventory as any).modelName = "Inventory";

  (Inventory as any).associate = (models: any) => {
    Inventory.belongsTo(models.Listing, {
      foreignKey: "listing_id",
      as: "listing"
    });
  };

  return Inventory;
};
