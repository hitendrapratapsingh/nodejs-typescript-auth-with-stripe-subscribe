import { Sequelize } from "sequelize";
import { config } from "../config/env";

export const sequelize = new Sequelize(
  config.db.name,
  config.db.user,
  config.db.pass,
  {
    host: config.db.host,
    dialect: "mysql",
    logging: false,
  }
);

// Import models
import { User, initUserModel } from "./models/User";
import { Token, initTokenModel } from "./models/Token";
import { Session, initSessionModel } from "./models/Session";
import { Role, initRoleModel } from "./models/Role";
import { Permission, initPermissionModel } from "./models/Permission";
import { RolePermission, initRolePermissionModel } from "./models/RolePermission";
import { Caregiver, initCaregiverModel } from "./models/Caregiver";
import { SubscriptionPlan, initSubscriptionPlanModel } from "./models/SubscriptionPlan";
import { SubscriptionPlanProvider, initSubscriptionPlanProviderModel } from "./models/SubscriptionPlanProvider";



// Payment Models
import {
  Payment,
  initPaymentModel,
} from "./models/Payment";

import {
  Subscription,
  initSubscriptionModel,
} from "./models/Subscription";

import {
  Invoice,
  initInvoiceModel,
} from "./models/Invoice";

import {
  PaymentCustomer,
  initPaymentCustomerModel,
} from "./models/PaymentCustomer";

// Initialize models
initUserModel(sequelize);
initRoleModel(sequelize);
initPermissionModel(sequelize);
initRolePermissionModel(sequelize);
initTokenModel(sequelize);
initSessionModel(sequelize);
initCaregiverModel(sequelize);
initSubscriptionPlanModel(sequelize);
initSubscriptionPlanProviderModel(sequelize);
// Payment models
initPaymentCustomerModel(sequelize);
initPaymentModel(sequelize);
initSubscriptionModel(sequelize);
initInvoiceModel(sequelize);

// Associations
User.hasMany(Token, { foreignKey: "userId" });
Token.belongsTo(User, { foreignKey: "userId" });

User.hasMany(Session, { foreignKey: "userId" });
Session.belongsTo(User, { foreignKey: "userId" });

// User ↔ Role
User.belongsTo(Role, { foreignKey: "roleId" });
Role.hasMany(User, { foreignKey: "roleId" });

// Role ↔ Permission
Role.belongsToMany(Permission, {
  through: RolePermission,
  foreignKey: "roleId",
});
Permission.belongsToMany(Role, {
  through: RolePermission,
  foreignKey: "permissionId",
});

// Caregiver ↔ User
User.hasOne(Caregiver, { foreignKey: "user_id" });
Caregiver.belongsTo(User, { foreignKey: "user_id" });

Subscription.belongsTo(SubscriptionPlan, { foreignKey: "planId" });
SubscriptionPlan.hasMany(Subscription, { foreignKey: "planId" });

// =============================
// Subscription Plan ↔ Provider Mapping
// =============================

SubscriptionPlan.hasMany(SubscriptionPlanProvider, {
  foreignKey: "plan_id",
  as: "providers",
});

SubscriptionPlanProvider.belongsTo(SubscriptionPlan, {
  foreignKey: "plan_id",
});

// =============================
// Payment System Associations
// =============================

// User → Payment
User.hasMany(Payment, { foreignKey: "userId" });
Payment.belongsTo(User, { foreignKey: "userId" });

// User → Subscription
User.hasMany(Subscription, { foreignKey: "userId" });
Subscription.belongsTo(User, { foreignKey: "userId" });

// User → PaymentCustomer
User.hasMany(PaymentCustomer, { foreignKey: "userId" });
PaymentCustomer.belongsTo(User, { foreignKey: "userId" });

// Subscription → Invoice
Subscription.hasMany(Invoice, { foreignKey: "subscriptionId" });
Invoice.belongsTo(Subscription, { foreignKey: "subscriptionId" });

// User → Invoice
User.hasMany(Invoice, { foreignKey: "userId" });
Invoice.belongsTo(User, { foreignKey: "userId" });

export {
  User,
  Token,
  Session,
  Payment,
  Subscription,
  Invoice,
  PaymentCustomer,
  Caregiver,
  SubscriptionPlan,
};
