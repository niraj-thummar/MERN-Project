const mongoose = require("mongoose");
const ServiceDeptPerson = require("./models/ServiceDeptPerson");
const dotenv = require("dotenv");

dotenv.config();

const migrateDeptPersonNames = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("✓ MongoDB connected successfully");

    // Mapping of Hindi names to English
    const nameMapping = {
      "राहुल शर्मा": "Rahul Sharma",
      "अमित वर्मा": "Amit Verma",
      "राज कुमार": "Raj Kumar",
      "प्रिया सिंह": "Priya Singh"
    };

    let updated = 0;

    // Update ServiceDeptPerson records
    for (const [hindiName, englishName] of Object.entries(nameMapping)) {
      const result = await ServiceDeptPerson.updateMany(
        { staffName: hindiName },
        { staffName: englishName }
      );
      if (result.modifiedCount > 0) {
        console.log(`✓ Updated ${result.modifiedCount} DeptPerson record(s): "${hindiName}" → "${englishName}"`);
        updated += result.modifiedCount;
      }
    }

    console.log(`\n✅ Migration completed!`);
    console.log(`   Total records updated: ${updated}`);

    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error("✗ Error:", error.message);
    process.exit(1);
  }
};

migrateDeptPersonNames();
