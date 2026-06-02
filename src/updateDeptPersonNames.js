const mongoose = require("mongoose");
const ServiceDeptPerson = require("./models/ServiceDeptPerson");
const Staff = require("./models/Staff");
const dotenv = require("dotenv");

dotenv.config();

const updateStaffNames = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("✓ MongoDB connected successfully");

    // Find all ServiceDeptPerson records
    const records = await ServiceDeptPerson.find().populate("staffId", "name");

    let updated = 0;
    for (const record of records) {
      if (record.staffId && record.staffId.name) {
        record.staffName = record.staffId.name;
        await record.save();
        console.log(`✓ Updated: ${record.staffName}`);
        updated++;
      }
    }

    console.log(`\n✅ Successfully updated ${updated} department persons with staff names!`);

    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error("✗ Error:", error.message);
    process.exit(1);
  }
};

updateStaffNames();
