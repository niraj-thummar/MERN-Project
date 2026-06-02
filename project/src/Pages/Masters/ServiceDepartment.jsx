function ServiceDepartment() {
  const data = [
    { id: 1, name: "IT" },
    { id: 2, name: "Maintenance" },
    { id: 3, name: "Housekeeping" }
  ]

  return (
    <>
      <h3>Service Department Master</h3>
      <table className="table table-bordered">
        <thead className="table-dark">
          <tr>
            <th>ID</th>
            <th>Department Name</th>
          </tr>
        </thead>
        <tbody>
          {data.map(d => (
            <tr key={d.id}>
              <td>{d.id}</td>
              <td>{d.name}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  )
}

export default ServiceDepartment
