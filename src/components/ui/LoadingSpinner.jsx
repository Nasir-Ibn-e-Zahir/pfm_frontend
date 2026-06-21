export default function LoadingSpinner() {
  return (
    <div className="flex flex-col items-center justify-center h-96">
      <div className="relative">
        <div className="w-16 h-16 border-4 border-emerald-200 rounded-full animate-spin-slow">
          <div className="absolute top-0 left-0 w-4 h-4 bg-emerald-500 rounded-full" />
        </div>
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-8 h-8 bg-gradient-to-br from-emerald-400 to-emerald-600 rounded-full animate-pulse" />
        </div>
      </div>
      <p className="mt-4 text-sm font-medium text-gray-500">Loading...</p>
    </div>
  )
}