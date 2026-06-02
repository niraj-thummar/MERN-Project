import { useState } from 'react'

function MasterTable({ data, title, onAdd, onEdit, onDelete, onToggleStatus, columns }) {
  const [deleteConfirmId, setDeleteConfirmId] = useState(null)

  return (
    <>
      <h2 className="mb-4 fw-bold">{title}</h2>

      <div className="card shadow-sm border-0">
        <div className="card-header bg-primary text-white d-flex justify-content-between align-items-center">
          <span className="fw-bold">{title} ({data.length})</span>
          <button className="btn btn-light btn-sm" onClick={onAdd}>
            + Add New
          </button>
        </div>
        <div className="card-body">
          {data.length === 0 ? (
            <div className="text-center py-5 text-muted">
              <p>No records found. Click "+ Add New" to create one.</p>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table table-bordered table-hover">
                <thead className="table-dark">
                  <tr>
                    {columns.map((col) => (
                      <th key={col.key}>{col.label}</th>
                    ))}
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {data.map((record) => (
                    <tr key={record.id}>
                      {columns.map((col) => (
                        <td key={col.key}>{record[col.key]}</td>
                      ))}
                      <td>
                        <button
                          className={`btn btn-sm ${record.isActive ? 'btn-success' : 'btn-secondary'}`}
                          onClick={() => onToggleStatus(record.id)}
                        >
                          {record.isActive ? 'Active' : 'Inactive'}
                        </button>
                      </td>
                      <td>
                        <button
                          className="btn btn-sm btn-outline-primary me-2"
                          onClick={() => onEdit(record)}
                        >
                          Edit
                        </button>
                        <button
                          className="btn btn-sm btn-outline-danger"
                          onClick={() => setDeleteConfirmId(record.id)}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      <div className={`modal fade ${deleteConfirmId ? 'show' : ''}`} style={{ display: deleteConfirmId ? 'block' : 'none' }} tabIndex="-1">
        <div className="modal-dialog">
          <div className="modal-content">
            <div className="modal-header bg-danger text-white">
              <h5 className="modal-title fw-bold">Confirm Delete</h5>
              <button type="button" className="btn-close btn-close-white" onClick={() => setDeleteConfirmId(null)}></button>
            </div>
            <div className="modal-body">
              <p className="mb-0">Are you sure you want to delete this record? This action cannot be undone.</p>
            </div>
            <div className="modal-footer">
              <button type="button" className="btn btn-secondary" onClick={() => setDeleteConfirmId(null)}>Cancel</button>
              <button
                type="button"
                className="btn btn-danger"
                onClick={() => {
                  onDelete(deleteConfirmId)
                  setDeleteConfirmId(null)
                }}
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      </div>
      {deleteConfirmId && <div className="modal-backdrop fade show" onClick={() => setDeleteConfirmId(null)}></div>}
    </>
  )
}

export default MasterTable
