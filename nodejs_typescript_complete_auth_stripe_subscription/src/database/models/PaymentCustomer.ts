import { DataTypes, Model, Sequelize, Optional } from "sequelize";

interface PaymentCustomerAttributes {
  id: number;
  userId: number;
  provider: string;
  providerCustomerId: string;
}

interface PaymentCustomerCreation
  extends Optional<PaymentCustomerAttributes, "id"> {}

export class PaymentCustomer
  extends Model<PaymentCustomerAttributes, PaymentCustomerCreation>
  implements PaymentCustomerAttributes
{
  public id!: number;
  public userId!: number;
  public provider!: string;
  public providerCustomerId!: string;
}

export const initPaymentCustomerModel = (sequelize: Sequelize) => {
  PaymentCustomer.init(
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

      providerCustomerId: {
        type: DataTypes.STRING,
        allowNull: false,
      },
    },
    {
      sequelize,
      tableName: "payment_customers",
      indexes: [
        { unique: true, fields: ["userId", "provider"] },
        { fields: ["providerCustomerId"] },
      ],
    }
  );
};