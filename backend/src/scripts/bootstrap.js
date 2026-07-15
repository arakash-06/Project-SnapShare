/**
 * Bootstrap script for first-time SnapShare SaaS setup.
 * Run: node src/scripts/bootstrap.js
 */
require("dotenv").config({ path: require("path").join(__dirname, "../../.env") });
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("../models/User");
const Studio = require("../models/Studio");

async function bootstrap() {
  await mongoose.connect(process.env.MONGO_URI);

  const adminExists = await User.findOne({ role: { $in: ["platform_admin", "super_admin"] } });
  if (adminExists) {
    console.log("Platform admin already exists:", adminExists.email);
    process.exit(0);
  }

  const email = process.env.BOOTSTRAP_ADMIN_EMAIL || "admin@snapshare.com";
  const password = process.env.BOOTSTRAP_ADMIN_PASSWORD || "Admin@123";
  const name = process.env.BOOTSTRAP_ADMIN_NAME || "Platform Admin";

  const hashedPassword = await bcrypt.hash(password, 10);
  const admin = await User.create({
    name,
    email,
    password: hashedPassword,
    role: "platform_admin",
  });

  console.log("Platform admin created:");
  console.log("  Email:", email);
  console.log("  Password:", password);

  const studioExists = await Studio.findOne();
  if (!studioExists) {
    const ownerPassword = process.env.BOOTSTRAP_OWNER_PASSWORD || "Owner@123";
    const ownerEmail = process.env.BOOTSTRAP_OWNER_EMAIL || "owner@demo-studio.com";

    const studio = await Studio.create({
      studioName: "Demo Photography Studio",
      email: ownerEmail,
      phone: "+91 9876543210",
      subscriptionPlan: "pro",
    });

    const ownerHash = await bcrypt.hash(ownerPassword, 10);
    const owner = await User.create({
      name: "Demo Studio Owner",
      email: ownerEmail,
      password: ownerHash,
      phone: "+91 9876543210",
      role: "studio_owner",
      studioId: studio._id,
    });

    studio.ownerId = owner._id;
    await studio.save();

    console.log("\nDemo studio created:");
    console.log("  Studio:", studio.studioName);
    console.log("  Owner Email:", ownerEmail);
    console.log("  Owner Password:", ownerPassword);
  }

  await mongoose.disconnect();
  console.log("\nBootstrap complete.");
}

bootstrap().catch((err) => {
  console.error(err);
  process.exit(1);
});
