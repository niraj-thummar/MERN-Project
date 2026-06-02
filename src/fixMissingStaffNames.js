const mongoose = require("mongoose");
const ServiceDeptPerson = require("./models/ServiceDeptPerson");
const Staff = require("./models/Staff");
const dotenv = require("dotenv");

dotenv.config();

const fixMissingStaffNames = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("✓ MongoDB connected successfully");

    // Find all records with missing staffName
    const recordsWithoutName = await ServiceDeptPerson.find({
      $or: [
        { staffName: null },
        { staffName: "" },
        { staffName: undefined }
      ]
    });

    console.log(`Found ${recordsWithoutName.length} records with missing staffName`);

    let updated = 0;

    for (const record of recordsWithoutName) {
      const staff = await Staff.findById(record.staffId);
      if (staff && staff.name) {
        record.staffName = staff.name;
        await record.save();
        console.log(`✓ Updated record ${record._id} with staffName: ${staff.name}`);
        updated++;
      }
    }

    console.log(`\n✓ Successfully updated ${updated} records`);

    await mongoose.disconnect();
  } catch (error) {
    console.error("❌ Error:", error.message);
    process.exit(1);
  }
};

fixMissingStaffNames();
