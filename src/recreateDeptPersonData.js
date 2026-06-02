const mongoose = require("mongoose");
const ServiceDeptPerson = require("./models/ServiceDeptPerson");
const Staff = require("./models/Staff");
const ServiceDept = require("./models/ServiceDept");
const User = require("./models/User");
const dotenv = require("dotenv");

dotenv.config();

const recreateData = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("✓ MongoDB connected successfully");

    // Delete all existing ServiceDeptPerson records
    const deleteResult = await ServiceDeptPerson.deleteMany({});
    console.log(`✓ Deleted ${deleteResult.deletedCount} old records`);

    // Get admin user
    let adminUser = await User.findOne({ role: "ADMIN" });
    if (!adminUser) {
      adminUser = await User.create({
        name: "Admin User",
        email: "admin@example.com",
        password: "password123",
        role: "ADMIN"
      });
      console.log("✓ Admin user created");
    }

    // Fetch all departments
    const depts = await ServiceDept.find();
    console.log(`✓ Found ${depts.length} departments`);

    // Fetch all staff
    const allStaff = await Staff.find();
    console.log(`✓ Found ${allStaff.length} staff members`);

    if (depts.length === 0 || allStaff.length === 0) {
      console.log("❌ No departments or staff found. Run seedStaffData.js first");
      process.exit(1);
    }

    // Create department person assignments
    let created = 0;
    
    // Add first 2 staff to IT Department
    const itDept = depts.find(d => d.serviceDeptName.includes("IT"));
    if (itDept) {
      for (let i = 0; i < Math.min(2, allStaff.length); i++) {
        const dp = await ServiceDeptPerson.create({
          serviceDeptId: itDept._id,
          staffId: allStaff[i]._id,
          staffName: allStaff[i].name,
          fromDate: new Date("2024-01-01"),
          toDate: null,
          description: `${allStaff[i].name} assigned to IT`,
          isHODStaff: false,
          createdBy: adminUser._id
        });
        console.log(`✓ Created: ${allStaff[i].name} → ${itDept.serviceDeptName}`);
        created++;
      }
    }

    // Add remaining staff to Maintenance Department
    const mainDept = depts.find(d => d.serviceDeptName.includes("Maintenance"));
    if (mainDept && allStaff.length > 2) {
      for (let i = 2; i < allStaff.length; i++) {
        const dp = await ServiceDeptPerson.create({
          serviceDeptId: mainDept._id,
          staffId: allStaff[i]._id,
          staffName: allStaff[i].name,
          fromDate: new Date("2024-01-01"),
          toDate: null,
          description: `${allStaff[i].name} assigned to Maintenance`,
          isHODStaff: false,
          createdBy: adminUser._id
        });
        console.log(`✓ Created: ${allStaff[i].name} → ${mainDept.serviceDeptName}`);
        created++;
      }
    }

    console.log(`\n✅ Successfully created ${created} new department persons with staffName!`);

    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error("✗ Error:", error.message);
    process.exit(1);
  }
};

recreateData();
