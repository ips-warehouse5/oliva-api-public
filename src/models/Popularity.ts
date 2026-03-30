import { DataTypes, Sequelize } from "sequelize";

module.exports = (sequelize: Sequelize) => {
  const Popularity = sequelize.define(
    "Popularity",
    {
      listing_id: {
        type: DataTypes.UUID,
        primaryKey: true,
        allowNull: false,
      },
      score: {
        type: DataTypes.FLOAT,
        allowNull: false,
      },
      window: {
        type: DataTypes.STRING,
        allowNull: false,
      },
    },
    {
      tableName: "popularity",
      modelName: "Popularity",
      timestamps: false,
    }
  );

  (Popularity as any).modelName = "Popularity";

  (Popularity as any).associate = (models: any) => {
    Popularity.belongsTo(models.Listing, {
      foreignKey: "listing_id",
      as: "listing"
    });
  };

  return Popularity;
};
