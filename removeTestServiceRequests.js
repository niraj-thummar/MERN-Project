const mongoose = require('mongoose')
const dotenv = require('dotenv')
const ServiceRequest = require('./src/models/ServiceRequest')

dotenv.config()

async function removeTestServiceRequests() {
  try {
    await mongoose.connect(process.env.MONGO_URI)
    console.log('Connected to MongoDB')

    // Delete all test service requests
    const result = await ServiceRequest.deleteMany({
      title: { $regex: 'Test Service Request' }
    })

    console.log(`✓ Deleted ${result.deletedCount} test service requests`)

    if (result.deletedCount > 0) {
      console.log('\n✓ All test data removed successfully!')
      console.log('HOD department is now empty.')
    } else {
      console.log('\nNo test service requests found to delete.')
    }

    mongoose.connection.close()
  } catch (error) {
    console.error('Error:', error.message)
    mongoose.connection.close()
  }
}

removeTestServiceRequests()
