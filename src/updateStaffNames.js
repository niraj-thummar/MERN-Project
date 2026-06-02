const mongoose = require("mongoose");
const Staff = require("./models/Staff");
const User = require("./models/User");
const dotenv = require("dotenv");

dotenv.config();

const updateStaffNames = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("✓ MongoDB connected successfully");

    // Find all staff records that don't have a name or need update
    const staffRecords = await Staff.find().populate("userId", "name");

    let updated = 0;
    for (const staff of staffRecords) {
      if (staff.userId && staff.userId.name) {
        staff.name = staff.userId.name;
        await staff.save();
        console.log(`✓ Updated staff: ${staff.name}`);
        updated++;
      }
    }

    console.log(`\n✅ Successfully updated ${updated} staff records with names!`);

    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error("✗ Error:", error.message);
    process.exit(1);
  }
};

updateStaffNames();
