import { DataTypes, Model, Sequelize } from "sequelize";

export class Permission extends Model {
  public id!: number;
  public name!: string;
}

export const initPermissionModel = (sequelize: Sequelize) => {
  Permission.init(
    {
      id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
      },
      name: {
        type: DataTypes.STRING,
        unique: true,
        allowNull: false,
      },
    },
    {
      sequelize,
      tableName: "permissions",
      timestamps: true,
    }
  );
};