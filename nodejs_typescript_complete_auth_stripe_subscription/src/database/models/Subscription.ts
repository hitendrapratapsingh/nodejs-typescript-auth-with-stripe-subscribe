import { DataTypes, Model, Sequelize, Optional } from "sequelize";

interface SubscriptionAttributes {
  id: number;
  userId: number;
  provider: string;
  providerSubscriptionId: string;
  providerPriceId?: string;
  status:
    | "incomplete"
    | "active"
    | "past_due"
    | "canceled"
    | "unpaid";
  currentPeriodStart?: Date;
  currentPeriodEnd?: Date;
  cancelAtPeriodEnd?: boolean;
}

interface SubscriptionCreation
  extends Optional<
    SubscriptionAttributes,
    "id" | "status" | "cancelAtPeriodEnd"
  > {}

export class Subscription
  extends Model<SubscriptionAttributes, SubscriptionCreation>
  implements SubscriptionAttributes
{
  public id!: number;
  public userId!: number;
  public provider!: string;
  public providerSubscriptionId!: string;
  public providerPriceId?: string;
  public status!: any;
  public currentPeriodStart?: Date;
  public currentPeriodEnd?: Date;
  public cancelAtPeriodEnd?: boolean;
}

export const initSubscriptionModel = (sequelize: Sequelize) => {
  Subscription.init(
    {
      id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },

      userId: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },

      provider: {
        type: DataTypes.STRING,
        allowNull: false,
      },

      providerSubscriptionId: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
      },

      providerPriceId: DataTypes.STRING,

      status: {
        type: DataTypes.ENUM(
          "incomplete",
          "active",
          "past_due",
          "canceled",
          "unpaid"
        ),
        defaultValue: "incomplete",
      },

      currentPeriodStart: DataTypes.DATE,
      currentPeriodEnd: DataTypes.DATE,

      cancelAtPeriodEnd: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
      },
    },
    {
      sequelize,
      tableName: "subscriptions",
      paranoid: true,
      indexes: [{ fields: ["userId"] }],
    }
  );
};