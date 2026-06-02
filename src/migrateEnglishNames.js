const mongoose = require("mongoose");
const User = require("./models/User");
const Staff = require("./models/Staff");
const dotenv = require("dotenv");

dotenv.config();

const migrateEnglishNames = async () => {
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

    let userUpdated = 0;
    let staffUpdated = 0;

    // Update User records
    for (const [hindiName, englishName] of Object.entries(nameMapping)) {
      const user = await User.findOneAndUpdate(
        { name: hindiName },
        { name: englishName },
        { new: true }
      );
      if (user) {
        console.log(`✓ User updated: "${hindiName}" → "${englishName}"`);
        userUpdated++;
      }
    }

    // Update Staff records
    for (const [hindiName, englishName] of Object.entries(nameMapping)) {
      const staff = await Staff.findOneAndUpdate(
        { name: hindiName },
        { name: englishName },
        { new: true }
      );
      if (staff) {
        console.log(`✓ Staff updated: "${hindiName}" → "${englishName}"`);
        staffUpdated++;
      }
    }

    console.log(`\n✅ Migration completed!`);
    console.log(`   Users updated: ${userUpdated}`);
    console.log(`   Staff updated: ${staffUpdated}`);

    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error("✗ Error:", error.message);
    process.exit(1);
  }
};

migrateEnglishNames();
