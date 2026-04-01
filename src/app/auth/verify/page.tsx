export default function Verify() {
  return (
    <div className="center-wrapper">
      <div className="absolute top-0 left-0 w-96 h-96 bg-gradient-to-br from-pink-200 to-transparent opacity-60 rounded-br-full blur-3xl" />
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-gradient-to-tl from-blue-200 to-transparent opacity-60 rounded-tl-full blur-3xl" />

      <div className="regency-card max-w-lg w-full text-center">
        <div className="text-8xl mb-6">💌</div>
        <h2 className="text-5xl text-gradient font-display font-bold mb-6">
          Almost There
        </h2>
        <p className="text-gray-600 mb-6 text-xl leading-relaxed">
          A verification missive has been sent to your correspondence address. 
          Please confirm your invitation to join our Society.
        </p>
        <p className="text-base text-gray-400">
          Check your inbox and spam folder
        </p>
      </div>
    </div>
  )
}