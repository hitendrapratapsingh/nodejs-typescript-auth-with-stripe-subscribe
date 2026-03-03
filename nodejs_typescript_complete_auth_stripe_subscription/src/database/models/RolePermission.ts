import { DataTypes, Model, Sequelize } from "sequelize";

export class RolePermission extends Model {
  public roleId!: number;
  public permissionId!: number;
}

export const initRolePermissionModel = (sequelize: Sequelize) => {
  RolePermission.init(
    {
      roleId: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      permissionId: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
    },
    {
      sequelize,
      tableName: "role_permissions",
      timestamps: false,
    }
  );
};