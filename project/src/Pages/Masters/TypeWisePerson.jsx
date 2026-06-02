function TypeWisePerson() {
  const data = [
    { type: "Computer Issue", person: "IT Technician" },
    { type: "AC Repair", person: "Maintenance Staff" }
  ]

  return (
    <>
      <h3>Service Request Type-Wise Person Mapping</h3>
      <table className="table table-bordered">
        <thead className="table-dark">
          <tr>
            <th>Request Type</th>
            <th>Assigned Person</th>
          </tr>
        </thead>
        <tbody>
          {data.map((d, i) => (
            <tr key={i}>
              <td>{d.type}</td>
              <td>{d.person}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  )
}

export default TypeWisePerson
