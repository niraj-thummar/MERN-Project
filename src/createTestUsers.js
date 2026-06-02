const mongoose = require("mongoose");
const User = require("./models/User");
const dotenv = require("dotenv");

dotenv.config();

const createTestUsers = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("✓ MongoDB connected successfully");

    // Delete existing test users
    await User.deleteMany({
      email: { $in: [
        "user@test.com",
        "admin@test.com",
        "hod@test.com",
        "technician@test.com"
      ]}
    });
    console.log("✓ Old test users deleted");

    // Create test users
    const testUsers = [
      {
        name: "Test User",
        email: "user@test.com",
        password: "password123",
        role: "REQUESTOR"
      },
      {
        name: "Test Admin",
        email: "admin@test.com",
        password: "password123",
        role: "ADMIN"
      },
      {
        name: "Test HOD",
        email: "hod@test.com",
        password: "password123",
        role: "HOD"
      },
      {
        name: "Test Technician",
        email: "technician@test.com",
        password: "password123",
        role: "TECHNICIAN"
      }
    ];

    for (const userData of testUsers) {
      const user = await User.create(userData);
      console.log(`✓ Created: ${user.email} (Role: ${user.role})`);
    }

    console.log("\n✅ All test users created successfully!");
    console.log("\n📋 Login Credentials:");
    console.log("├─ User: user@test.com / password123");
    console.log("├─ Admin: admin@test.com / password123");
    console.log("├─ HOD: hod@test.com / password123");
    console.log("└─ Technician: technician@test.com / password123");

    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error("✗ Error:", error.message);
    process.exit(1);
  }
};

createTestUsers();
