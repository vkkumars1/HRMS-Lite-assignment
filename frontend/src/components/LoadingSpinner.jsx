export default function LoadingSpinner({ size = 'md', fullScreen = false }) {
  const sizes = {
    sm: 'w-5 h-5 border-2',
    md: 'w-8 h-8 border-[3px]',
    lg: 'w-12 h-12 border-4',
  }

  const spinner = (
    <div className="relative">
      <div className={`${sizes[size]} border-gray-100 rounded-full`}></div>
      <div className={`${sizes[size]} border-blue-500 rounded-full border-t-transparent animate-spin absolute top-0 left-0`}></div>
    </div>
  )

  if (fullScreen) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-white/80 backdrop-blur-sm z-50 transition-all duration-300">
        <div className="flex flex-col items-center gap-3">
          {spinner}
          <p className="text-gray-500 text-sm font-medium animate-pulse">Loading...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex justify-center items-center py-8">
      {spinner}
    </div>
  )
}
