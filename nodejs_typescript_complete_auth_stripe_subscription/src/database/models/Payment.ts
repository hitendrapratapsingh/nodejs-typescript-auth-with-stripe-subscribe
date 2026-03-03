import { DataTypes, Model, Sequelize, Optional } from "sequelize";

interface PaymentAttributes {
  id: number;
  userId: number;
  provider: string;
  providerPaymentId?: string;
  providerSessionId?: string;
  amount: number;
  currency: string;
  status: "pending" | "succeeded" | "failed" | "refunded";
  description?: string;
}

interface PaymentCreation
  extends Optional<PaymentAttributes, "id" | "status"> {}

export class Payment
  extends Model<PaymentAttributes, PaymentCreation>
  implements PaymentAttributes
{
  public id!: number;
  public userId!: number;
  public provider!: string;
  public providerPaymentId?: string;
  public providerSessionId?: string;
  public amount!: number;
  public currency!: string;
  public status!: "pending" | "succeeded" | "failed" | "refunded";
  public description?: string;
}

export const initPaymentModel = (sequelize: Sequelize) => {
  Payment.init(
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

      providerPaymentId: DataTypes.STRING,
      providerSessionId: DataTypes.STRING,

      amount: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
      },

      currency: {
        type: DataTypes.STRING,
        allowNull: false,
      },

      status: {
        type: DataTypes.ENUM("pending", "succeeded", "failed", "refunded"),
        defaultValue: "pending",
      },

      description: DataTypes.STRING,
    },
    {
      sequelize,
      tableName: "payments",
      paranoid: true,
      indexes: [
        { fields: ["userId"] },
        { fields: ["providerPaymentId"] },
      ],
    }
  );
};