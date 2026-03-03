import { DataTypes, Model, Sequelize, Optional } from "sequelize";

interface InvoiceAttributes {
  id: number;
  userId: number;
  subscriptionId?: number;
  provider: string;
  providerInvoiceId?: string;
  amountDue?: number;
  amountPaid?: number;
  currency?: string;
  status?: string;
  invoicePdf?: string;
  periodStart?: Date;
  periodEnd?: Date;
}

interface InvoiceCreation extends Optional<InvoiceAttributes, "id"> {}

export class Invoice
  extends Model<InvoiceAttributes, InvoiceCreation>
  implements InvoiceAttributes
{
  public id!: number;
  public userId!: number;
  public subscriptionId?: number;
  public provider!: string;
}

export const initInvoiceModel = (sequelize: Sequelize) => {
  Invoice.init(
    {
      id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },

      userId: { type: DataTypes.INTEGER, allowNull: false },

      subscriptionId: DataTypes.INTEGER,

      provider: { type: DataTypes.STRING, allowNull: false },

      providerInvoiceId: DataTypes.STRING,

      amountDue: DataTypes.DECIMAL(10, 2),
      amountPaid: DataTypes.DECIMAL(10, 2),

      currency: DataTypes.STRING,
      status: DataTypes.STRING,

      invoicePdf: DataTypes.STRING,

      periodStart: DataTypes.DATE,
      periodEnd: DataTypes.DATE,
    },
    {
      sequelize,
      tableName: "invoices",
      paranoid: true,
    }
  );
};