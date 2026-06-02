function ServiceRequestType() {
  const data = [
    { id: 1, type: "Computer Issue", service: "Technical" },
    { id: 2, type: "AC Repair", service: "Facility" }
  ]

  return (
    <>
      <h3>Service Request Type Master</h3>
      <table className="table table-bordered">
        <thead className="table-dark">
          <tr>
            <th>Request Type</th>
            <th>Service Type</th>
          </tr>
        </thead>
        <tbody>
          {data.map(d => (
            <tr key={d.id}>
              <td>{d.type}</td>
              <td>{d.service}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  )
}

export default ServiceRequestType
