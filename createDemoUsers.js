const mongoose = require('mongoose')
const dotenv = require('dotenv')
const User = require('./src/models/User')
const Staff = require('./src/models/Staff')
const Campus = require('./src/models/Campus')
const ServiceDept = require('./src/models/ServiceDept')

dotenv.config()

async function createDemoUsers() {
  try {
    await mongoose.connect(process.env.MONGO_URI)
    console.log('Connected to MongoDB')

    // Get or create campus
    let campus = await Campus.findOne({ campusName: 'Main Campus' })
    if (!campus) {
      campus = await Campus.create({ campusName: 'Main Campus', location: 'Main Building' })
    }

    // Create departments
    const deptNames = ['IT Department', 'Maintenance', 'HR Department']
    const depts = {}

    for (const deptName of deptNames) {
      let dept = await ServiceDept.findOne({ serviceDeptName: deptName })
      if (!dept) {
        const admin = await User.findOne({ role: 'ADMIN' }) || await User.findOne({})
        dept = await ServiceDept.create({
          serviceDeptName: deptName,
          campusId: campus._id,
          description: deptName,
          createdBy: admin._id
        })
      }
      depts[deptName] = dept
    }

    // Demo users with consistent passwords
    const demoUsers = [
      { email: 'user@example.com', password: 'user123', name: 'User', role: 'REQUESTOR' },
      { email: 'tech@example.com', password: 'tech123', name: 'Technician', role: 'TECHNICIAN' },
      { email: 'hod@example.com', password: 'hod123', name: 'HOD User', role: 'HOD' },
      { email: 'admin@example.com', password: 'admin123', name: 'Admin User', role: 'ADMIN' }
    ]

    for (const userData of demoUsers) {
      // Delete existing user
      await User.deleteOne({ email: userData.email })

      // Create new user
      const user = new User({
        name: userData.name,
        email: userData.email,
        password: userData.password,
        role: userData.role
      })

      await user.save()
      console.log(`✓ ${userData.role} created: ${userData.email}`)

      // Create staff record for HOD and TECHNICIAN
      if (userData.role === 'HOD' || userData.role === 'TECHNICIAN') {
        // Delete existing staff record
        await Staff.deleteOne({ userId: user._id })

        const deptForStaff = depts['IT Department']
        await Staff.create({
          userId: user._id,
          name: userData.name,
          campusId: campus._id,
          serviceDeptId: deptForStaff._id,
          designation: userData.role === 'HOD' ? 'IT Head' : 'Technician',
          mobile: '9876543210',
          isActive: true
        })
        console.log(`  └─ Staff record created`)
      }
    }

    console.log('\n✓ All demo users created successfully!')
    console.log('\nDemo Credentials:')
    demoUsers.forEach(user => {
      console.log(`${user.role}: email: ${user.email} | password: ${user.password}`)
    })

    mongoose.connection.close()
  } catch (error) {
    console.error('Error:', error.message)
    mongoose.connection.close()
  }
}

createDemoUsers()
