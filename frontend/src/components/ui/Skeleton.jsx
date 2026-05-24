export const SkeletonCard = () => (
  <div className="card p-4 space-y-3">
    <div className="skeleton h-28 w-full rounded-lg" />
    <div className="skeleton h-4 w-3/4" />
    <div className="skeleton h-3 w-1/2" />
    <div className="flex justify-between pt-1">
      <div className="skeleton h-5 w-16" />
      <div className="skeleton h-8 w-28 rounded-lg" />
    </div>
  </div>
)

export const SkeletonTable = ({ rows = 5, cols = 4 }) => (
  <div className="card overflow-hidden">
    <div className="p-4 border-b border-gray-100">
      <div className="skeleton h-5 w-40" />
    </div>
    <div className="divide-y divide-gray-50">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="px-4 py-3 flex gap-4">
          {Array.from({ length: cols }).map((_, j) => (
            <div key={j} className={`skeleton h-4 ${j === 0 ? 'flex-[2]' : 'flex-1'}`} />
          ))}
        </div>
      ))}
    </div>
  </div>
)

export const SkeletonStat = () => (
  <div className="card p-5 space-y-2">
    <div className="skeleton h-3 w-24" />
    <div className="skeleton h-8 w-32" />
    <div className="skeleton h-3 w-16" />
  </div>
)

export default SkeletonCard