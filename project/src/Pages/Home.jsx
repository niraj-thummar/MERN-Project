import { Link } from 'react-router-dom'

function Home() {
  return (
    <>

      <div className="bg-light p-5 rounded shadow-sm mb-4">
        <h1 className="fw-bold mb-3">
          Service Request Management System
        </h1>

        <p className="text-muted fs-5">
          A centralized platform to raise, track, assign, and resolve
          service requests efficiently across departments.
        </p>

        <div className="mt-4">
          <Link to="/add-request" className="btn btn-primary me-2">
            Raise Request
          </Link>

          <Link to="/requestor" className="btn btn-outline-secondary">
            View Dashboard
          </Link>
        </div>
      </div>

      <div className="row text-center">
        <div className="col-md-4 mb-3">
          <div className="card h-100 shadow-sm">
            <div className="card-body">
              <h5 className="card-title">Raise Requests</h5>
              <p className="card-text text-muted">
                Easily create service requests for technical, facility
                or administrative issues.
              </p>
            </div>
          </div>
        </div>

        <div className="col-md-4 mb-3">
          <div className="card h-100 shadow-sm">
            <div className="card-body">
              <h5 className="card-title">Track Status</h5>
              <p className="card-text text-muted">
                Track the real-time status of your requests from
                submission to resolution.
              </p>
            </div>
          </div>
        </div>

        <div className="col-md-4 mb-3">
          <div className="card h-100 shadow-sm">
            <div className="card-body">
              <h5 className="card-title">Role-Based Dashboards</h5>
              <p className="card-text text-muted">
                Separate dashboards for Requestor, Technician and HOD
                for smooth workflow.
              </p>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}

export default Home
