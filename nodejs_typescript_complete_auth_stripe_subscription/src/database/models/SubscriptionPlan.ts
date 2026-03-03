import { DataTypes, Model, Sequelize } from "sequelize";

export class SubscriptionPlan extends Model {
  public id!: number;
  public name!: string; // Free, Premium
  public code!: string; // FREE, PREMIUM_MONTHLY
  public price!: number;
  public currency!: string;
  public duration_days!: number; // 30, 365 etc
  public is_active!: boolean;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

export const initSubscriptionPlanModel = (sequelize: Sequelize) => {
  SubscriptionPlan.init(
    {
      name: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      code: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
      },
      price: {
        type: DataTypes.FLOAT,
        allowNull: false,
      },
      currency: {
        type: DataTypes.STRING,
        defaultValue: "USD",
      },
      duration_days: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      is_active: {
        type: DataTypes.BOOLEAN,
        defaultValue: true,
      },
    },
    {
      sequelize,
      tableName: "subscription_plans",
    }
  );
};