import { useState } from 'react'

function TechnicianDashboard() {

  const [requests, setRequests] = useState([
    {
      id: 1,
      title: "Computer Not Working",
      requestor: "Student A",
      status: "Assigned"
    },
    {
      id: 2,
      title: "AC Repair",
      requestor: "Staff B",
      status: "In Progress"
    }
  ])

  return (
    <>
      <h3 className="mb-3">Technician Dashboard</h3>

      <div className="row mb-4">
        <div className="col-md-4">
          <div className="card shadow-sm text-center">
            <div className="card-body">
              <h5>Total Assigned</h5>
              <h3>{requests.length}</h3>
            </div>
          </div>
        </div>
      </div>

      <div className="card shadow-sm">
        <div className="card-header fw-bold">
          Assigned Service Requests
        </div>

        <div className="card-body">
          <table className="table table-bordered">
            <thead className="table-dark">
              <tr>
                <th>Title</th>
                <th>Requestor</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {requests.map(req => (
                <tr key={req.id}>
                  <td>{req.title}</td>
                  <td>{req.requestor}</td>

                  <td>
                    {req.status === "Assigned" && (
                      <span className="badge bg-secondary">
                        Assigned
                      </span>
                    )}

                    {req.status === "In Progress" && (
                      <span className="badge bg-info">
                        In Progress
                      </span>
                    )}

                    {req.status === "Completed" && (
                      <span className="badge bg-success">
                        Completed
                      </span>
                    )}
                  </td>

                  <td>
                    {req.status !== "Completed" ? (
                      <button className="btn btn-sm btn-primary">
                        Update
                      </button>
                    ) : (
                      <span className="text-muted">No Action</span>
                    )}
                  </td>

                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  )
}

export default TechnicianDashboard
