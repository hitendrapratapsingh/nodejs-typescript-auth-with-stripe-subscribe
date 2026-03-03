import { DataTypes, Model, Sequelize } from "sequelize";

export class Session extends Model {}

export const initSessionModel = (sequelize: Sequelize) => {
  Session.init(
    {
      userId: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      refreshToken: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      ipAddress: DataTypes.STRING,
      userAgent: DataTypes.STRING,
      device: DataTypes.STRING,
      expiresAt: DataTypes.DATE,
      revoked: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
      },
    },
    {
      sequelize,
      tableName: "sessions",
      paranoid: true,
    }
  );
};
