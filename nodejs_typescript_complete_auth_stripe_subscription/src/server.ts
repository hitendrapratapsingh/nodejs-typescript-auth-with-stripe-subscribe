import { sequelize } from "./database";
import { app } from "./app";
import { seedRoles } from "./database/seeders/roles";
import { seedAdminUser } from "./database/seeders/admin";

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await sequelize.authenticate();
    console.log("Database connected");

    // ⚠️ Only use alter in development
    if (process.env.NODE_ENV === "development") {
      await sequelize.sync({ alter: true });
      // await sequelize.sync({ force: true });
      await seedRoles();
      await seedAdminUser();
      console.log("Database synced (development)");
    } else {
      await sequelize.sync(); // No alter in production
    }

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });

  } catch (error) {
    console.error("Server failed to start:", error);
    process.exit(1);
  }
};

startServer();