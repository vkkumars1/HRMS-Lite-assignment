'use client';

import { useState } from 'react'
import Button from './Button'

export default function AttendanceForm({ employees, onSubmit, onCancel, initialData = null }) {
  const [formData, setFormData] = useState(
    initialData || {
      employee_id: '',
      date: new Date().toISOString().split('T')[0],
      status: 'present',
    }
  )
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }))
    // Clear error for this field
    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: '',
      }))
    }
  }

  const validateForm = () => {
    const newErrors = {}
    if (!formData.employee_id) {
      newErrors.employee_id = 'Please select an employee'
    }
    if (!formData.date) {
      newErrors.date = 'Date is required'
    }
    if (!formData.status) {
      newErrors.status = 'Status is required'
    }
    return newErrors
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const newErrors = validateForm()
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors)
      return
    }

    setLoading(true)
    try {
      // Convert employee_id to integer
      const submitData = {
        ...formData,
        employee_id: parseInt(formData.employee_id),
      }
      await onSubmit(submitData)
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Employee
        </label>
        <select
          name="employee_id"
          value={formData.employee_id}
          onChange={handleChange}
          className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${errors.employee_id ? 'border-red-500' : 'border-gray-300'
            }`}
        >
          <option value="">Select an employee</option>
          {employees.map((emp) => (
            <option key={emp.id} value={emp.id}>
              {emp.full_name} ({emp.employee_id})
            </option>
          ))}
        </select>
        {errors.employee_id && (
          <p className="text-red-500 text-sm mt-1">{errors.employee_id}</p>
        )}
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Date
        </label>
        <input
          type="date"
          name="date"
          value={formData.date}
          onChange={handleChange}
          className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${errors.date ? 'border-red-500' : 'border-gray-300'
            }`}
          disabled={initialData !== null}
        />
        {errors.date && (
          <p className="text-red-500 text-sm mt-1">{errors.date}</p>
        )}
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Status
        </label>
        <div className="grid grid-cols-2 gap-4">
          <label
            className={`cursor-pointer border rounded-xl p-4 flex items-center justify-center gap-2 transition-all ${formData.status === 'present'
                ? 'bg-green-50 border-green-500 text-green-700 ring-1 ring-green-500'
                : 'border-gra-200 hover:bg-gray-50'
              }`}
          >
            <input
              type="radio"
              name="status"
              value="present"
              checked={formData.status === 'present'}
              onChange={handleChange}
              className="sr-only"
            />
            <span className="text-xl">✓</span>
            <span className="font-medium">Present</span>
          </label>

          <label
            className={`cursor-pointer border rounded-xl p-4 flex items-center justify-center gap-2 transition-all ${formData.status === 'absent'
                ? 'bg-red-50 border-red-500 text-red-700 ring-1 ring-red-500'
                : 'border-gray-200 hover:bg-gray-50'
              }`}
          >
            <input
              type="radio"
              name="status"
              value="absent"
              checked={formData.status === 'absent'}
              onChange={handleChange}
              className="sr-only"
            />
            <span className="text-xl">✗</span>
            <span className="font-medium">Absent</span>
          </label>
        </div>
        {errors.status && (
          <p className="text-red-500 text-sm mt-1">{errors.status}</p>
        )}
      </div>

      <div className="flex gap-3 pt-4">
        <Button
          type="submit"
          disabled={loading}
          className="flex-1"
        >
          {loading ? 'Saving...' : 'Mark Attendance'}
        </Button>
        <Button
          type="button"
          variant="secondary"
          onClick={onCancel}
          disabled={loading}
          className="flex-1"
        >
          Cancel
        </Button>
      </div>
    </form >
  )
}
