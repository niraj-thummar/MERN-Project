const mongoose = require("mongoose");
const ServiceDeptPerson = require("./models/ServiceDeptPerson");
const Staff = require("./models/Staff");
require("./config/db");

async function fixStaffNames() {
  try {
    console.log("Starting staff names fix...");

    // Get all ServiceDeptPerson records
    const allRecords = await ServiceDeptPerson.find();
    console.log(`Found ${allRecords.length} records to check`);

    let updated = 0;
    for (const record of allRecords) {
      // Skip if staffName already exists and is not empty
      if (record.staffName && typeof record.staffName === 'string' && record.staffName.trim()) {
        console.log(`✓ Record ${record._id} already has name: ${record.staffName}`);
        continue;
      }

      // Get staff details
      const staff = await Staff.findById(record.staffId).populate('userId');
      if (!staff) {
        console.log(`✗ Staff not found for record ${record._id}`);
        continue;
      }

      // Determine staff name
      const staffName = staff.name || (staff.userId?.name) || 'Unknown';
      
      // Update record
      await ServiceDeptPerson.findByIdAndUpdate(
        record._id,
        { staffName: staffName },
        { new: true }
      );

      console.log(`✓ Updated record ${record._id} with name: ${staffName}`);
      updated++;
    }

    console.log(`\n✅ Fix completed! Updated ${updated} records.`);
    process.exit(0);
  } catch (error) {
    console.error("❌ Error:", error);
    process.exit(1);
  }
}

fixStaffNames();
