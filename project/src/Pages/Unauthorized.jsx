function Unauthorized() {
  return (
    <div className="min-vh-100 d-flex align-items-center justify-content-center bg-light">
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-md-6 text-center">
            <div className="card shadow-lg border-0">
              <div className="card-body p-5">
                <h1 className="display-1 text-danger mb-3">403</h1>
                <h2 className="mb-3">Access Denied</h2>
                <p className="text-muted fs-5 mb-4">
                  You don't have permission to access this page. Please contact your administrator.
                </p>
                <a href="/login" className="btn btn-primary">
                  Back to Login
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Unauthorized
