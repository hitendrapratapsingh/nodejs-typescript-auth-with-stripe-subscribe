import { z } from "zod";

export const registerSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters")
    .max(50, "Name too long"),

  email: z
    .string()
    .trim()
    .email("Invalid email format")
    .toLowerCase(),

  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(100)
    .regex(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
      "Password must contain at least one uppercase letter, one lowercase letter, and one number"
    ),
}).strict(); // 🔥 no extra fields allowed

export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .email("Invalid email format")
    .toLowerCase(),

  password: z.string().min(1, "Password is required"),
}).strict();


const usersQuerySchema = z.object({
  page: z.coerce.number().min(1).optional(),
  limit: z.coerce.number().min(1).max(100).optional(),
  search: z.string().trim().optional(),
  role: z.string().optional(),
  isActive: z.enum(["true", "false"]).optional(),
});