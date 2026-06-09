import { cn } from '../../lib/utils'

const statusStyles = {
  completed: 'bg-green-100 text-green-800',
  voided: 'bg-red-100 text-red-800',
  held: 'bg-yellow-100 text-yellow-800',
  active: 'bg-green-100 text-green-800',
  inactive: 'bg-gray-100 text-gray-600',
  low: 'bg-red-100 text-red-800',
}

export default function StatusBadge({ status, className }) {
  return (
    <span className={cn(
      'inline-flex items-center px-2 py-0.5 text-xs font-medium rounded-full capitalize',
      statusStyles[status] || 'bg-gray-100 text-gray-600',
      className
    )}>
      {status}
    </span>
  )
}
