function ServiceType() {
  const data = [
    { id: 1, name: "Technical" },
    { id: 2, name: "Facility" },
    { id: 3, name: "Administrative" }
  ]

  return (
    <>
      <h3>Service Type Master</h3>
      <table className="table table-bordered">
        <thead className="table-dark">
          <tr>
            <th>ID</th>
            <th>Service Type</th>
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

export default ServiceType
