'use client';

import Button from './Button'

export default function EmptyState({ icon, title, description, action, actionLabel }) {
  return (
    <div className="text-center py-12 px-6 bg-white rounded-lg border border-gray-200">
      <div className="text-5xl mb-4">{icon}</div>
      <h3 className="text-xl font-semibold text-gray-900 mb-2">{title}</h3>
      <p className="text-gray-600 mb-6">{description}</p>
      {action && actionLabel && (
        <Button onClick={action}>{actionLabel}</Button>
      )}
    </div>
  )
}
