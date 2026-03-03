import bcrypt from "bcrypt";
import { User } from "../models/User";
import { Role } from "../models/Role";

export const seedAdminUser = async () => {
  // 1️⃣ Find ADMIN role
  const adminRole = await Role.findOne({ where: { name: "admin" } });

  if (!adminRole) {
    console.log("ADMIN role not found. Skipping admin user seeding.");
    return;
  }

  // 2️⃣ Check if admin already exists
  const existingAdmin = await User.findOne({
    where: { email: "hitendra.suntec@gmail.com" },
  });

  if (existingAdmin) {
    console.log("Admin user already exists.");
    return;
  }

  // 3️⃣ Hash password
  const hashedPassword = await bcrypt.hash("Admin@123", 12);

  // 4️⃣ Create admin user
  await User.create({
    name: "Super Admin",
    email: "hitendra.suntec@gmail.com",
    password: hashedPassword,
    role: 'admin',
    isEmailVerified: 1,
    roleId: adminRole.id,
  });

  console.log("Default admin user created.");
};