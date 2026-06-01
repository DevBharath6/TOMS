/**
 * Seed initial Super Admin user.
 * Run: npm run seed:admin
 */
import dotenv from "dotenv";
import { fileURLToPath } from "url";
import { dirname, join } from "path";
import { connectDB, disconnectDB } from "../src/config/db.js";
import User from "../src/models/User.model.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: join(__dirname, "../.env") });

const SUPER_ADMIN = {
  firstName: "Bharath",
  lastName: "Admin",
  email: "bharathkumar@datavalley.ai",
  password: "Admin@123",
  role: "super_admin",
  isActive: true,
};

const seedSuperAdmin = async () => {
  await connectDB();

  const existingUser = await User.findOne({
    email: SUPER_ADMIN.email.toLowerCase(),
  });

  if (existingUser) {
    console.log(`Super admin already exists: ${existingUser.email}`);
    return;
  }

  const user = await User.create(SUPER_ADMIN);

  console.log("Super admin created successfully:");
  console.log(`  Name:  ${user.firstName} ${user.lastName}`);
  console.log(`  Email: ${user.email}`);
  console.log(`  Role:  ${user.role}`);
  console.log(`  ID:    ${user._id}`);
};

seedSuperAdmin()
  .catch((error) => {
    console.error("Seed failed:", error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await disconnectDB();
    process.exit();
  });
