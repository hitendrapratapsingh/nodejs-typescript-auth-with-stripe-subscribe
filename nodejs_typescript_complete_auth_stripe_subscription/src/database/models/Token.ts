import { DataTypes, Model, Sequelize } from "sequelize";

export class Token extends Model {}

export const initTokenModel = (sequelize: Sequelize) => {
  Token.init(
    {
      userId: DataTypes.INTEGER,
      token: DataTypes.STRING,
      type: DataTypes.ENUM("refresh", "email_verify", "password_reset"),
      expiresAt: DataTypes.DATE,
      revoked: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
      },
    },
    {
      sequelize,
      tableName: "tokens",
      paranoid: true,
    }
  );
};
