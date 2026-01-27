'use client';

import { useState, useEffect } from 'react'
import Button from '../components/Button'
import Modal from '../components/Modal'
import Alert from '../components/Alert'
import LoadingSpinner from '../components/LoadingSpinner'
import EmptyState from '../components/EmptyState'
import AttendanceForm from '../components/AttendanceForm'
import { attendanceAPI, employeeAPI } from '../services/api'

export default function Attendance() {
  const [attendance, setAttendance] = useState([])
  const [employees, setEmployees] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [alert, setAlert] = useState(null)
  const [filters, setFilters] = useState({
    employeeId: '',
    startDate: '',
    endDate: '',
  })

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      setLoading(true)
      const [empRes, attRes] = await Promise.all([
        employeeAPI.getAll(),
        attendanceAPI.getAll({}),
      ])
      setEmployees(empRes.data)
      setAttendance(attRes.data)
    } catch (error) {
      setAlert({
        type: 'error',
        message: error.response?.data?.detail || 'Failed to load attendance records',
      })
    } finally {
      setLoading(false)
    }
  }

  const applyFilters = async () => {
    try {
      setLoading(true)
      const params = {}
      if (filters.employeeId) params.employee_id = filters.employeeId
      if (filters.startDate) params.start_date = filters.startDate
      if (filters.endDate) params.end_date = filters.endDate

      const response = await attendanceAPI.getAll(params)
      setAttendance(response.data)
    } catch (error) {
      setAlert({
        type: 'error',
        message: 'Failed to filter records',
      })
    } finally {
      setLoading(false)
    }
  }

  const handleClearFilters = async () => {
    setFilters({
      employeeId: '',
      startDate: '',
      endDate: '',
    })
    await fetchData()
  }

  const handleMarkAttendance = async (formData) => {
    try {
      await attendanceAPI.create(formData)
      setAlert({
        type: 'success',
        message: 'Attendance marked successfully',
      })
      setShowForm(false)
      await applyFilters()
    } catch (error) {
      const errorMsg = error.response?.data?.detail || 'Failed to mark attendance'
      setAlert({
        type: 'error',
        message: errorMsg,
      })
    }
  }

  const handleDeleteClick = async (record) => {
    if (window.confirm('Are you sure you want to delete this attendance record?')) {
      try {
        await attendanceAPI.delete(record.id)
        setAlert({
          type: 'success',
          message: 'Attendance record deleted successfully',
        })
        await applyFilters()
      } catch (error) {
        setAlert({
          type: 'error',
          message: error.response?.data?.detail || 'Failed to delete record',
        })
      }
    }
  }

  const getEmployeeName = (empId) => {
    const emp = employees.find((e) => e.id === empId)
    return emp ? emp.full_name : 'Unknown'
  }

  if (loading) return <LoadingSpinner fullScreen />

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-900">Attendance Management</h1>
        <Button onClick={() => setShowForm(true)}>+ Mark Attendance</Button>
      </div>

      {alert && (
        <Alert
          type={alert.type}
          message={alert.message}
          onClose={() => setAlert(null)}
        />
      )}

      {/* Filters */}
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Filters</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Employee
            </label>
            <select
              value={filters.employeeId}
              onChange={(e) =>
                setFilters((prev) => ({
                  ...prev,
                  employeeId: e.target.value,
                }))
              }
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">All Employees</option>
              {employees.map((emp) => (
                <option key={emp.id} value={emp.id}>
                  {emp.full_name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Start Date
            </label>
            <input
              type="date"
              value={filters.startDate}
              onChange={(e) =>
                setFilters((prev) => ({
                  ...prev,
                  startDate: e.target.value,
                }))
              }
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              End Date
            </label>
            <input
              type="date"
              value={filters.endDate}
              onChange={(e) =>
                setFilters((prev) => ({
                  ...prev,
                  endDate: e.target.value,
                }))
              }
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        <div className="flex gap-2 mt-4">
          <Button size="sm" onClick={applyFilters}>
            Apply Filters
          </Button>
          <Button size="sm" variant="secondary" onClick={handleClearFilters}>
            Clear Filters
          </Button>
        </div>
      </div>

      {/* Attendance Records */}
      {attendance.length === 0 ? (
        <EmptyState
          icon="📅"
          title="No attendance records"
          description="Mark attendance to get started"
          action={() => setShowForm(true)}
          actionLabel="Mark Attendance"
        />
      ) : (
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Employee
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Status
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {attendance.map((record) => (
                <tr key={record.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {getEmployeeName(record.employee_id)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {new Date(record.date).toLocaleDateString(undefined, {
                      weekday: 'short',
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric',
                    })}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${record.status === 'present'
                        ? 'bg-green-100 text-green-800'
                        : 'bg-red-100 text-red-800'
                        }`}
                    >
                      {record.status === 'present' ? '✓ Present' : '✗ Absent'}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm">
                    <button
                      onClick={() => handleDeleteClick(record)}
                      className="text-red-500 hover:text-red-700 font-medium text-xs hover:underline"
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

      <Modal
        isOpen={showForm}
        title="Mark Attendance"
        onClose={() => setShowForm(false)}
        onConfirm={() => { }}
      >
        <AttendanceForm
          employees={employees}
          onSubmit={handleMarkAttendance}
          onCancel={() => setShowForm(false)}
        />
      </Modal>
    </div>
  )
}
