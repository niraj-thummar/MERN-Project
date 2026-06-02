const mongoose = require("mongoose");
const ServiceRequestStatus = require("./models/ServiceRequestStatus");
const User = require("./models/User");
const dotenv = require("dotenv");

dotenv.config();

const seedStatuses = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("✓ MongoDB connected successfully");

    // Get an admin user or any user
    let user = await User.findOne({ role: "ADMIN" });
    
    if (!user) {
      user = await User.findOne();
    }

    if (!user) {
      console.log("❌ No users found in database. Please create a user first.");
      await mongoose.disconnect();
      process.exit(1);
    }

    console.log(`✓ Using user: ${user.email}`);

    const defaultStatuses = [
      {
        name: "Pending",
        systemName: "PENDING",
        sequence: 1,
        description: "Request has been submitted and is waiting for approval"
      },
      {
        name: "Approved",
        systemName: "APPROVED",
        sequence: 2,
        description: "Request has been approved by HOD"
      },
      {
        name: "In Progress",
        systemName: "IN_PROGRESS",
        sequence: 3,
        description: "Technician is working on the request"
      },
      {
        name: "Completed",
        systemName: "COMPLETED",
        sequence: 4,
        description: "Request has been completed"
      },
      {
        name: "Rejected",
        systemName: "REJECTED",
        sequence: 5,
        description: "Request has been rejected"
      }
    ];

    // Delete existing statuses
    await ServiceRequestStatus.deleteMany({});
    console.log("✓ Existing statuses cleared");

    // Create new statuses
    for (const statusData of defaultStatuses) {
      const status = await ServiceRequestStatus.create({
        ...statusData,
        userId: user._id
      });
      console.log(`✓ Created: ${status.name} (${status.systemName})`);
    }

    console.log("\n✅ All default statuses created successfully!");
    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error("✗ Error:", error.message);
    process.exit(1);
  }
};

seedStatuses();
