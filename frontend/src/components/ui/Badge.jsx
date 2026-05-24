const V = {
  blue:   'bg-blue-50 text-blue-700 border border-blue-200',
  red:    'bg-red-50 text-red-700 border border-red-200',
  green:  'bg-green-50 text-green-700 border border-green-200',
  amber:  'bg-amber-50 text-amber-700 border border-amber-200',
  gray:   'bg-gray-100 text-gray-600 border border-gray-200',
  purple: 'bg-purple-50 text-purple-700 border border-purple-200',
}

const DOT = {
  blue: 'bg-blue-500', red: 'bg-red-500', green: 'bg-green-500',
  amber: 'bg-amber-500', gray: 'bg-gray-400', purple: 'bg-purple-500',
}

export default function Badge({ children, variant = 'gray', dot = false }) {
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold ${V[variant]}`}>
      {dot && <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${DOT[variant]}`} />}
      {children}
    </span>
  )
}