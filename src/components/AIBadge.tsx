interface AIBadgeProps {
  aiGenerated: boolean
  confidence?: number
}

export default function AIBadge({ aiGenerated, confidence }: AIBadgeProps) {
  if (!aiGenerated) {
    return (
      <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800 border border-green-200">
        <span className="w-2 h-2 bg-green-500 rounded-full mr-2 animate-pulse" />
        Quill of Human Hand
      </span>
    )
  }

  return (
    <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800 border border-red-200">
      <span className="w-2 h-2 bg-red-500 rounded-full mr-2" />
      Machine Forged
      {confidence && (
        <span className="ml-1 opacity-75">({Math.round(confidence * 100)}%)</span>
      )}
    </span>
  )
}