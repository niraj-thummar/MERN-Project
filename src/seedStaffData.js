const mongoose = require("mongoose");
const User = require("./models/User");
const Staff = require("./models/Staff");
const ServiceDept = require("./models/ServiceDept");
const Campus = require("./models/Campus");
const ServiceDeptPerson = require("./models/ServiceDeptPerson");
const dotenv = require("dotenv");

dotenv.config();

const seedStaffData = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("✓ MongoDB connected successfully");

    // Get or create admin user first
    let adminUser = await User.findOne({ role: "ADMIN" });
    if (!adminUser) {
      console.log("❌ No admin user found. Creating one...");
      adminUser = await User.create({
        name: "Admin",
        email: "admin@example.com",
        password: "password123",
        role: "ADMIN"
      });
    }
    console.log("✓ Using admin:", adminUser.name);

    // 1. Create Campus if not exists
    let campus = await Campus.findOne({ campusName: "Main Campus" });
    if (!campus) {
      campus = await Campus.create({
        campusName: "Main Campus",
        location: "Main Building"
      });
      console.log("✓ Campus created:", campus.campusName);
    }

    // 2. Create Departments if not exists
    let itDept = await ServiceDept.findOne({ serviceDeptName: "IT Department" });
    if (!itDept) {
      itDept = await ServiceDept.create({
        serviceDeptName: "IT Department",
        campusId: campus._id,
        description: "Information Technology",
        createdBy: adminUser._id
      });
      console.log("✓ Department created:", itDept.serviceDeptName);
    }

    let maintenanceDept = await ServiceDept.findOne({ serviceDeptName: "Maintenance" });
    if (!maintenanceDept) {
      maintenanceDept = await ServiceDept.create({
        serviceDeptName: "Maintenance",
        campusId: campus._id,
        description: "Maintenance Department",
        createdBy: adminUser._id
      });
      console.log("✓ Department created:", maintenanceDept.serviceDeptName);
    }

    // 3. Create Staff Users
    const staffUsers = [
      {
        name: "Rahul Sharma",
        email: "rahul@example.com",
        password: "password123",
        role: "TECHNICIAN"
      },
      {
        name: "Amit Verma",
        email: "amit@example.com",
        password: "password123",
        role: "HOD"
      },
      {
        name: "Raj Kumar",
        email: "raj@example.com",
        password: "password123",
        role: "TECHNICIAN"
      },
      {
        name: "Priya Singh",
        email: "priya@example.com",
        password: "password123",
        role: "TECHNICIAN"
      }
    ];

    const staffIds = [];
    for (const userData of staffUsers) {
      // Check if user exists
      let user = await User.findOne({ email: userData.email });
      if (!user) {
        user = await User.create(userData);
        console.log(`✓ User created: ${user.name} (${user.email})`);
      } else {
        console.log(`✓ User already exists: ${user.name}`);
      }

      // Create Staff record if not exists
      let staff = await Staff.findOne({ userId: user._id });
      if (!staff) {
        staff = await Staff.create({
          userId: user._id,
          campusId: campus._id,
          serviceDeptId: user.role === "HOD" ? maintenanceDept._id : itDept._id,
          designation: user.role === "HOD" ? "Head of Department" : "Technician",
          name: user.name,
          mobile: "9999999" + Math.floor(Math.random() * 10000).toString().padStart(4, "0"),
          isActive: true
        });
        console.log(`✓ Staff created: ${user.name} - ${staff.designation}`);
        staffIds.push({ staff: staff._id, user: user });
      } else {
        console.log(`✓ Staff already exists: ${user.name}`);
        staffIds.push({ staff: staff._id, user: user });
      }
    }

    // 4. Create Department Persons
    if (!adminUser) {
      console.log("❌ No admin user found");
      await mongoose.disconnect();
      process.exit(1);
    }

    // Add staff to IT Department
    for (let i = 0; i < Math.min(2, staffIds.length); i++) {
      const existing = await ServiceDeptPerson.findOne({
        staffId: staffIds[i].staff,
        serviceDeptId: itDept._id
      });

      if (!existing) {
        const deptPerson = await ServiceDeptPerson.create({
          serviceDeptId: itDept._id,
          staffId: staffIds[i].staff,
          fromDate: new Date("2024-01-01"),
          toDate: null,
          description: `${staffIds[i].user.name} is assigned to IT Department`,
          isHODStaff: false,
          createdBy: adminUser._id
        });
        console.log(`✓ Department Person created: ${staffIds[i].user.name} → IT Department`);
      }
    }

    // Add HOD to Maintenance
    for (let i = 2; i < staffIds.length; i++) {
      const existing = await ServiceDeptPerson.findOne({
        staffId: staffIds[i].staff,
        serviceDeptId: maintenanceDept._id
      });

      if (!existing) {
        const deptPerson = await ServiceDeptPerson.create({
          serviceDeptId: maintenanceDept._id,
          staffId: staffIds[i].staff,
          fromDate: new Date("2024-01-01"),
          toDate: null,
          description: `${staffIds[i].user.name} is assigned to Maintenance`,
          isHODStaff: staffIds[i].user.role === "HOD",
          createdBy: adminUser._id
        });
        console.log(`✓ Department Person created: ${staffIds[i].user.name} → Maintenance`);
      }
    }

    console.log("\n✅ All staff data seeded successfully!");
    console.log("\n📋 Staff Created:");
    staffIds.forEach(item => {
      console.log(`   • ${item.user.name} (${item.user.email}) - ${item.user.role}`);
    });

    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error("✗ Error:", error.message);
    process.exit(1);
  }
};

seedStaffData();
