// Note: ServicePriority is no longer used as Priority is managed as part of ServiceRequest
// This file is kept for reference only
import { useState, useEffect } from 'react'

function ServicePriority() {
  return (
    <div className="p-4">
      <h2 className="text-2xl font-bold">Service Priority</h2>
      <p className="text-gray-600 mt-2">Priority levels are managed within service request creation.</p>
      <p className="text-gray-600 mt-2">Available priorities: High, Medium, Low</p>
    </div>
  )
}

export default ServicePriority
