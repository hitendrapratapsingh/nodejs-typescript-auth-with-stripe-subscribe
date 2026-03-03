import { Router } from "express";
import { Op } from "sequelize";
import { z } from "zod";

import { User } from "../../database/models/User";
import { authMiddleware } from "../../shared/middlewares/auth";
import { roleMiddleware } from "../../shared/middlewares/role";
import { successResponse } from "../../shared/utils/response";
import { asyncHandler } from "../../shared/utils/asyncHandler";

const router = Router();

/* VALIDATION */

const usersQuerySchema = z.object({
  page: z.coerce.number().min(1).optional(),
  limit: z.coerce.number().min(1).max(100).optional(),
  search: z.string().trim().optional(),
  role: z.string().optional(),
  isActive: z.enum(["true", "false"]).optional(),
});

/* GET USERS */

router.get(
  "/",
  authMiddleware,
  roleMiddleware("admin"),
  asyncHandler(async (req, res) => {
    const parsed = usersQuerySchema.parse(req.query);

    const page = parsed.page || 1;
    const limit = parsed.limit || 10;
    const offset = (page - 1) * limit;

    const where: any = {};

    if (parsed.search) {
      where[Op.or] = [
        { name: { [Op.like]: `%${parsed.search}%` } },
        { email: { [Op.like]: `%${parsed.search}%` } },
      ];
    }

    if (parsed.role) {
      where.role = parsed.role;
    }

    if (parsed.isActive !== undefined) {
      where.isActive = parsed.isActive === "true";
    }

    const { rows, count } = await User.findAndCountAll({
      where,
      limit,
      offset,
      order: [["createdAt", "DESC"]],
      attributes: { exclude: ["password"] },
    });

    return successResponse(
      res,
      {
        users: rows,
        pagination: {
          total: count,
          page,
          limit,
          totalPages: Math.ceil(count / limit),
        },
      },
      "Users fetched successfully"
    );
  })
);

export default router;