'use client';

import { useState, useEffect } from 'react'
import Alert from '../components/Alert'
import Skeleton from '../components/Skeleton'
import { dashboardAPI, employeeAPI } from '../services/api'

function DashboardSkeleton() {
  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div>
        <Skeleton className="h-10 w-48" />
        <Skeleton className="h-5 w-32 mt-2" />
      </div>

      {/* Stats Grid Skeleton */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="bg-white rounded-lg shadow p-6 border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <Skeleton className="h-4 w-24 mb-2" />
                <Skeleton className="h-8 w-16" />
              </div>
              <Skeleton className="h-10 w-10 rounded-full" />
            </div>
          </div>
        ))}
      </div>

      {/* Chart Skeleton */}
      <div className="bg-white rounded-lg shadow p-6 border border-gray-100">
        <Skeleton className="h-6 w-64 mb-6" />
        <div className="flex items-center gap-8">
          <Skeleton className="w-32 h-32 rounded-full" />
          <div className="flex-1 space-y-4">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
          </div>
        </div>
      </div>

      {/* Table Skeleton */}
      <div className="bg-white rounded-lg shadow p-6 border border-gray-100">
        <Skeleton className="h-6 w-72 mb-6" />
        <div className="space-y-4">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="flex gap-4">
              <Skeleton className="h-12 w-1/4" />
              <Skeleton className="h-12 w-full" />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default function Dashboard() {
  const [stats, setStats] = useState(null)
  const [employees, setEmployees] = useState([])
  const [employeeStats, setEmployeeStats] = useState([])
  const [loading, setLoading] = useState(true)
  const [alert, setAlert] = useState(null)

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const fetchDashboardData = async () => {
    try {
      setLoading(true)
      const [statsRes, empRes] = await Promise.all([
        dashboardAPI.getStats(),
        employeeAPI.getAll(),
      ])

      setStats(statsRes.data)
      setEmployees(empRes.data)

      // Parallelize fetching individual employee stats even further if needed, 
      // but Promise.all inside already handles concurrent requests.
      if (empRes.data.length > 0) {
        const allEmployeeStats = await Promise.all(
          empRes.data.map((emp) => employeeAPI.getStats(emp.id))
        )
        setEmployeeStats(allEmployeeStats.map((res) => res.data))
      }
    } catch (error) {
      console.error(error)
      setAlert({
        type: 'error',
        message: 'Failed to load dashboard data. Please try again.',
      })
    } finally {
      // Small artificial delay to prevent layout thrashing on super fast loads
      // and let the skeleton look nice for a moment (optional, can be removed for raw speed)
      setTimeout(() => setLoading(false), 300)
    }
  }

  if (loading) return <DashboardSkeleton />

  const attendancePercentage =
    stats && stats.total_employees > 0
      ? Math.round((stats.present_count_today / stats.total_employees) * 100)
      : 0

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div>
        <h1 className="text-4xl font-bold text-gray-900 tracking-tight">Dashboard</h1>
        <p className="text-gray-500 mt-2 font-medium">Welcome back to HRMS Lite</p>
      </div>

      {alert && (
        <Alert
          type={alert.type}
          message={alert.message}
          onClose={() => setAlert(null)}
        />
      )}

      {/* Main Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Employees', value: stats?.total_employees, icon: '👥', color: 'text-blue-600' },
          { label: 'Attendance Records', value: stats?.total_attendance_records, icon: '📋', color: 'text-purple-600' },
          { label: 'Present Today', value: stats?.present_count_today, icon: '✓', color: 'text-green-600' },
          { label: 'Absent Today', value: stats?.absent_count_today, icon: '✗', color: 'text-red-500' },
        ].map((item, idx) => (
          <div key={idx} className="bg-white rounded-xl shadow-sm hover:shadow-md transition-shadow p-6 border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm font-medium">{item.label}</p>
                <p className={`text-3xl font-bold mt-1 ${item.color == 'text-red-500' || item.color == 'text-green-600' ? item.color : 'text-gray-900'}`}>{item.value || 0}</p>
              </div>
              <div className="text-3xl bg-gray-50 w-12 h-12 flex items-center justify-center rounded-lg">{item.icon}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Today's Attendance Summary */}
      <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
        <h2 className="text-lg font-bold text-gray-900 mb-6">
          Today's Attendance Overview
        </h2>
        <div className="flex flex-col md:flex-row items-center gap-8 md:gap-16">
          <div className="relative w-40 h-40 flex-shrink-0">
            {/* Simple SVG Donut Chart */}
            <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
              <circle
                cx="50"
                cy="50"
                r="40"
                fill="none"
                stroke="#f3f4f6"
                strokeWidth="12"
              />
              <circle
                cx="50"
                cy="50"
                r="40"
                fill="none"
                stroke="#10b981"
                strokeWidth="12"
                strokeDasharray={`${attendancePercentage * 2.51} 251.2`}
                strokeLinecap="round"
                className="transition-all duration-1000 ease-out"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-3xl font-bold text-gray-900">{attendancePercentage}%</span>
              <span className="text-xs text-gray-500 font-medium uppercase tracking-wide">Present</span>
            </div>
          </div>

          <div className="flex-1 w-full grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Custom Stats Bars */}
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Present</span>
                <span className="font-semibold text-gray-900">{stats?.present_count_today}</span>
              </div>
              <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                <div className="h-full bg-green-500 rounded-full" style={{ width: `${(stats?.present_count_today / (stats?.total_employees || 1)) * 100}%` }}></div>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Absent</span>
                <span className="font-semibold text-gray-900">{stats?.absent_count_today}</span>
              </div>
              <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                <div className="h-full bg-red-500 rounded-full" style={{ width: `${(stats?.absent_count_today / (stats?.total_employees || 1)) * 100}%` }}></div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Employee Attendance Performance */}
      <div className="bg-white rounded-xl shadow-sm overflow-hidden border border-gray-100">
        <div className="px-6 py-4 border-b border-gray-100 bg-gray-50/50">
          <h2 className="text-lg font-bold text-gray-900">
            Performance Breakdown
          </h2>
        </div>

        {employees.length === 0 ? (
          <div className="p-8 text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gray-100 mb-4">
              <span className="text-2xl">👤</span>
            </div>
            <p className="text-gray-500 font-medium">No employees found in the system yet.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-100">
              <thead className="bg-gray-50/50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Employee
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Records
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Attendance Rate
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-50">
                {employees.map((emp, index) => {
                  const stat = employeeStats[index]
                  const rate =
                    stat && stat.total_days > 0
                      ? Math.round((stat.total_present / stat.total_days) * 100)
                      : 0
                  return (
                    <tr key={emp.id} className="hover:bg-blue-50/30 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-blue-500 to-indigo-600 text-white flex items-center justify-center text-xs font-bold mr-3 shadow-sm">
                            {emp.full_name.charAt(0)}
                          </div>
                          <div className="text-sm font-medium text-gray-900">{emp.full_name}</div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        <span className="font-semibold text-gray-900">{stat?.total_days || 0}</span> days logged
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex gap-2 text-xs font-medium">
                          <span className="px-2 py-1 rounded bg-green-100 text-green-700">P: {stat?.total_present || 0}</span>
                          <span className="px-2 py-1 rounded bg-red-100 text-red-700">A: {stat?.total_absent || 0}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="w-full max-w-[140px]">
                          <div className="flex justify-between text-xs mb-1">
                            <span className={`font-bold ${rate >= 90 ? 'text-green-600' : rate >= 75 ? 'text-blue-600' : 'text-amber-600'}`}>{rate}%</span>
                          </div>
                          <div className="w-full bg-gray-100 rounded-full h-1.5">
                            <div
                              className={`h-1.5 rounded-full transition-all duration-500 ${rate >= 90 ? 'bg-green-500' : rate >= 75 ? 'bg-blue-500' : rate >= 50 ? 'bg-amber-500' : 'bg-red-500'
                                }`}
                              style={{ width: `${rate}%` }}
                            ></div>
                          </div>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
