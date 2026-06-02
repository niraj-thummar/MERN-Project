function MasterModal({ 
  isOpen, 
  isEditing, 
  title, 
  onClose, 
  onSave, 
  onSubmit,
  formData, 
  setFormData, 
  errors, 
  masterLabel = 'Name',
  children 
}) {
  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
    if (errors[name]) {
      errors[name] = ''
    }
  }

  const handleCheckboxChange = (e) => {
    setFormData(prev => ({
      ...prev,
      isActive: e.target.checked
    }))
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (onSubmit) {
      onSubmit(e)
    } else if (onSave) {
      onSave()
    }
  }

  if (!isOpen) return null

  return (
    <>
      {/* Modal Backdrop */}
      <div 
        className="fixed inset-0 bg-black bg-opacity-50 z-40 backdrop-blur-sm" 
        onClick={onClose}
      ></div>

      {/* Modal */}
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-xl shadow-2xl w-full max-w-md max-h-[90vh] overflow-y-auto" style={{boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.3)'}}>
          {/* Modal Header */}
          <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white px-6 py-4 rounded-t-xl flex justify-between items-center">
            <h3 className="text-2xl font-bold">{title}</h3>
            <button 
              type="button" 
              onClick={onClose}
              className="text-white hover:bg-blue-800 rounded-full p-1 transition"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Modal Body */}
          <form onSubmit={handleSubmit}>
            <div className="p-6 space-y-4">
              {children || (
                <>
                  <div className="form-group">
                    <label className="form-label fw-bold text-dark mb-2">
                      {masterLabel}
                    </label>
                    <input
                      type="text"
                      className={`form-control form-control-lg ${
                        errors.name ? 'is-invalid' : ''
                      }`}
                      name="name"
                      value={formData.name || ''}
                      onChange={handleChange}
                      placeholder={`Enter ${masterLabel.toLowerCase()}`}
                      style={{borderRadius: '0.5rem', borderWidth: '2px'}}
                    />
                    {errors.name && (
                      <div className="invalid-feedback d-block mt-2" style={{fontSize: '0.875rem'}}>
                        <svg className="w-4 h-4 inline me-1" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                        </svg>
                        {errors.name}
                      </div>
                    )}
                  </div>

                  <div className="form-check" style={{padding: '0.75rem', backgroundColor: '#f8f9fa', borderRadius: '0.5rem'}}>
                    <input
                      className="form-check-input"
                      type="checkbox"
                      id="isActive"
                      name="isActive"
                      checked={formData.isActive || false}
                      onChange={handleCheckboxChange}
                    />
                    <label className="form-check-label fw-500" htmlFor="isActive">
                      Active
                    </label>
                  </div>
                </>
              )}
            </div>

            {/* Modal Footer */}
            <div className="bg-light px-6 py-4 rounded-b-xl flex justify-end gap-3 border-top">
              <button 
                type="button" 
                onClick={onClose}
                className="btn btn-secondary btn-lg"
                style={{borderRadius: '0.5rem', padding: '0.6rem 1.5rem'}}
              >
                Cancel
              </button>
              <button 
                type="submit" 
                className="btn btn-success btn-lg"
                style={{borderRadius: '0.5rem', padding: '0.6rem 1.5rem'}}
              >
                {isEditing ? 'Update' : 'Add'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </>
  )
}

export default MasterModal
