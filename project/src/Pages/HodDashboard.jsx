function HodDashboard() {
  const requests = [
    {
      id: 1,
      title: "Computer Issue",
      department: "IT",
      status: "Pending Approval"
    },
    {
      id: 2,
      title: "AC Repair",
      department: "Maintenance",
      status: "Approved"
    }
  ]

  return (
    <>
      <h3 className="mb-3">HOD Dashboard</h3>

      <div className="row mb-4">
        <div className="col-md-4">
          <div className="card shadow-sm text-center">
            <div className="card-body">
              <h6>Total Requests</h6>
              <h3>{requests.length}</h3>
            </div>
          </div>
        </div>

        <div className="col-md-4">
          <div className="card shadow-sm text-center">
            <div className="card-body">
              <h6>Pending Approval</h6>
              <h3>
                {requests.filter(r => r.status === "Pending Approval").length}
              </h3>
            </div>
          </div>
        </div>
      </div>

      <div className="card shadow-sm">
        <div className="card-header fw-bold">
          Department Service Requests
        </div>

        <div className="card-body">
          <table className="table table-bordered">
            <thead className="table-dark">
              <tr>
                <th>Title</th>
                <th>Department</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {requests.map(req => (
                <tr key={req.id}>
                  <td>{req.title}</td>
                  <td>{req.department}</td>
                  <td>
                    <span className={
                      req.status === "Approved"
                        ? "badge bg-success"
                        : "badge bg-warning"
                    }>
                      {req.status}
                    </span>
                  </td>
                  <td>
                    <button className="btn btn-sm btn-success me-2">
                      Approve
                    </button>
                    <button className="btn btn-sm btn-secondary">
                      Assign
                    </button>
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

export default HodDashboard
