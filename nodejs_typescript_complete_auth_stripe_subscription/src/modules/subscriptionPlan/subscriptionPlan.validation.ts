import Joi from "joi";

export const createPlanSchema = Joi.object({
  name: Joi.string().required(),
  code: Joi.string().required(),
  price: Joi.number().positive().required(),
  currency: Joi.string().default("USD"),
  interval: Joi.string().valid("month", "year").required(),
  duration_days: Joi.number().integer().positive().required(),
  features: Joi.object().optional(),
  providers: Joi.array().items(
    Joi.object({
      provider: Joi.string().valid("stripe", "apple", "google").required(),
      external_id: Joi.string().required(),
      external_product_id: Joi.string().optional(),
    })
  ).optional()
});

export const updatePlanSchema = Joi.object({
  name: Joi.string().optional(),
  price: Joi.number().min(0).optional(),
  currency: Joi.string().optional(),
  duration_days: Joi.number().min(0).optional(),
  is_active: Joi.boolean().optional(),
});