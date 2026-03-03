import { Role } from "../models/Role";

export const seedRoles = async () => {
  await Role.findOrCreate({ where: { name: "admin" } });
  await Role.findOrCreate({ where: { name: "user" } });
};