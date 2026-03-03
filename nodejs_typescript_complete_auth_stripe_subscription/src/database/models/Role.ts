import { DataTypes, Model, Sequelize } from "sequelize";

export class Role extends Model {
  public id!: number;
  public name!: string;
}

export const initRoleModel = (sequelize: Sequelize) => {
  Role.init(
    {
      id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
      },
      name: {
        type: DataTypes.STRING(255),
        allowNull: false,
      },
    },
    {
      sequelize,
      tableName: "roles",
      timestamps: true,
      indexes: [
        {
          name: "unique_role_name",
          unique: true,
          fields: ["name"],
        },
      ],
    }
  );
};