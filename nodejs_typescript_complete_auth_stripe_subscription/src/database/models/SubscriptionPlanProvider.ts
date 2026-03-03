import { DataTypes, Model, Sequelize } from "sequelize";

export class SubscriptionPlanProvider extends Model {
  public id!: number;
  public plan_id!: number;
  public provider!: "stripe" | "apple" | "google";
  public external_id!: string;
  public external_product_id!: string | null;
  public is_active!: boolean;
}

export const initSubscriptionPlanProviderModel = (sequelize: Sequelize) => {
  SubscriptionPlanProvider.init(
    {
      plan_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      provider: {
        type: DataTypes.ENUM("stripe", "apple", "google"),
        allowNull: false,
      },
      external_id: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      external_product_id: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      is_active: {
        type: DataTypes.BOOLEAN,
        defaultValue: true,
      },
    },
    {
      sequelize,
      tableName: "subscription_plan_providers",
    }
  );
};