import { DataTypes, Model, Sequelize } from "sequelize";

export class Caregiver extends Model {
  public id!: number;          // auto-increment (default by Sequelize)
  public user_id!: number;
  public name!: string;
  public email!: string;
  public phone!: string;

  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
  public readonly deletedAt!: Date | null;
}

export const initCaregiverModel = (sequelize: Sequelize) => {
  Caregiver.init(
    {
      user_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },

      name: {
        type: DataTypes.STRING,
        allowNull: false,
      },

      email: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: { isEmail: true },
      },

      phone: {
        type: DataTypes.STRING,
        allowNull: false,
      },
    },
    {
      sequelize,
      tableName: "caregivers",
      paranoid: true,
      indexes: [
        {
          fields: ["user_id"],
        },
      ],
    }
  );
};