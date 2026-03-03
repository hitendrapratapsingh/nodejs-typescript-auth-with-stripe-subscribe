import { SubscriptionPlan } from "../../database/models/SubscriptionPlan";
import { SubscriptionPlanProvider } from "../../database/models/SubscriptionPlanProvider";
import { AppError } from "../../shared/utils/AppError";
import { sequelize } from "../../database";

export class SubscriptionPlanService {

  /* ================= CREATE PLAN ================= */
  static async create(data: any) {
    const transaction = await sequelize.transaction();

    try {
      const existing = await SubscriptionPlan.findOne({
        where: { code: data.code },
      });

      if (existing) {
        throw new AppError("Plan code already exists", 400);
      }

      // 1️⃣ Create Business Plan
      const plan = await SubscriptionPlan.create(
        {
          name: data.name,
          code: data.code,
          price: data.price,
          currency: data.currency,
          interval: data.interval,
          duration_days: data.duration_days,
          features: data.features || null,
          is_active: true,
        },
        { transaction }
      );

      // 2️⃣ Create Provider Mappings (Optional)
      if (data.providers && Array.isArray(data.providers)) {
        for (const provider of data.providers) {
          await SubscriptionPlanProvider.create(
            {
              plan_id: plan.id,
              provider: provider.provider,
              external_id: provider.external_id,
              external_product_id: provider.external_product_id || null,
              is_active: true,
            },
            { transaction }
          );
        }
      }

      await transaction.commit();
      return plan;

    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  /* ================= LIST PLANS ================= */
  static async list() {
    return SubscriptionPlan.findAll({
      include: [
        {
          model: SubscriptionPlanProvider,
          as: "providers",
        },
      ],
      order: [["createdAt", "DESC"]],
    });
  }

  /* ================= GET PLAN ================= */
  static async getById(id: number) {
    const plan = await SubscriptionPlan.findByPk(id, {
      include: [
        {
          model: SubscriptionPlanProvider,
          as: "providers",
        },
      ],
    });

    if (!plan) throw new AppError("Plan not found", 404);

    return plan;
  }

  /* ================= UPDATE PLAN ================= */
  static async update(id: number, data: any) {
    const transaction = await sequelize.transaction();

    try {
      const plan = await this.getById(id);

      await plan.update(
        {
          name: data.name,
          price: data.price,
          currency: data.currency,
          interval: data.interval,
          duration_days: data.duration_days,
          features: data.features,
          is_active: data.is_active,
        },
        { transaction }
      );

      // Optional: update provider mappings
      if (data.providers && Array.isArray(data.providers)) {

        // Remove old mappings
        await SubscriptionPlanProvider.destroy({
          where: { plan_id: id },
          transaction,
        });

        // Recreate mappings
        for (const provider of data.providers) {
          await SubscriptionPlanProvider.create(
            {
              plan_id: id,
              provider: provider.provider,
              external_id: provider.external_id,
              external_product_id: provider.external_product_id || null,
              is_active: true,
            },
            { transaction }
          );
        }
      }

      await transaction.commit();
      return plan;

    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  /* ================= DELETE PLAN ================= */
  static async delete(id: number) {
    const plan = await this.getById(id);
    await SubscriptionPlanProvider.destroy({
      where: { plan_id: id },
    });
    await plan.destroy();
    return true;
  }

}