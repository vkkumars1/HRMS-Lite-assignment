'use client';

import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import Button from '../components/Button'
import Modal from '../components/Modal'
import Alert from '../components/Alert'
import LoadingSpinner from '../components/LoadingSpinner'
import EmptyState from '../components/EmptyState'
import EmployeeForm from '../components/EmployeeForm'
import { employeeAPI } from '../services/api'

export default function Employees() {
  const navigate = useNavigate()
  const [employees, setEmployees] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [alert, setAlert] = useState(null)
  const [searchTerm, setSearchTerm] = useState('')

  useEffect(() => {
    fetchEmployees()
  }, [])

  const fetchEmployees = async () => {
    try {
      setLoading(true)
      const response = await employeeAPI.getAll()
      setEmployees(response.data)
    } catch (error) {
      setAlert({
        type: 'error',
        message: error.response?.data?.detail || 'Failed to load employees',
      })
    } finally {
      setLoading(false)
    }
  }

  const handleAddEmployee = async (formData) => {
    try {
      await employeeAPI.create(formData)
      setAlert({
        type: 'success',
        message: 'Employee added successfully',
      })
      setShowForm(false)
      fetchEmployees()
    } catch (error) {
      setAlert({
        type: 'error',
        message: error.response?.data?.detail || 'Failed to add employee',
      })
    }
  }

  const handleDeleteClick = async (employee) => {
    if (window.confirm(`Are you sure you want to delete ${employee.full_name}? This action cannot be undone.`)) {
      try {
        await employeeAPI.delete(employee.id)
        setAlert({
          type: 'success',
          message: 'Employee deleted successfully',
        })
        fetchEmployees()
      } catch (error) {
        setAlert({
          type: 'error',
          message: error.response?.data?.detail || 'Failed to delete employee',
        })
      }
    }
  }

  const filteredEmployees = employees.filter(
    (emp) =>
      emp.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      emp.employee_id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      emp.email.toLowerCase().includes(searchTerm.toLowerCase())
  )

  if (loading) return <LoadingSpinner fullScreen />

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-900">Employees</h1>
        <Button onClick={() => setShowForm(true)}>+ Add Employee</Button>
      </div>

      {alert && (
        <Alert
          type={alert.type}
          message={alert.message}
          onClose={() => setAlert(null)}
        />
      )}

      <div className="bg-white rounded-lg shadow p-4">
        <input
          type="text"
          placeholder="Search by name, ID, or email..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      {filteredEmployees.length === 0 ? (
        <EmptyState
          icon="👥"
          title={searchTerm ? 'No results found' : 'No employees yet'}
          description={
            searchTerm
              ? 'Try adjusting your search terms'
              : 'Add your first employee to get started'
          }
          action={() => setShowForm(true)}
          actionLabel="Add Employee"
        />
      ) : (
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Employee ID
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Name
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Email
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Department
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredEmployees.map((employee) => (
                <tr key={employee.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {employee.employee_id}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {employee.full_name}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                    {employee.email}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                    {employee.department}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm space-x-2">
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => navigate(`/employees/${employee.id}`)}
                    >
                      View
                    </Button>
                    <Button
                      size="sm"
                      variant="danger"
                      onClick={() => handleDeleteClick(employee)}
                    >
                      Delete
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal
        isOpen={showForm}
        title="Add New Employee"
        onClose={() => setShowForm(false)}
        onConfirm={() => { }}
      >
        <EmployeeForm
          onSubmit={handleAddEmployee}
          onCancel={() => setShowForm(false)}
        />
      </Modal>
    </div>
  )
}
