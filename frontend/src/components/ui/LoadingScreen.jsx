const LoadingScreen = () => (
  <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center">
    <div className="relative">
      <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-primary-500 to-secondary-600 flex items-center justify-center shadow-glow-blue animate-pulse-slow">
        <span className="text-4xl">✈️</span>
      </div>
      <div className="absolute -inset-2 rounded-3xl border-2 border-primary-500/30 animate-ping" />
    </div>
    <h1 className="mt-6 text-2xl font-display font-bold text-white">CareerPilot Cameroon</h1>
    <p className="mt-2 text-slate-400 text-sm">Loading your experience...</p>
    <div className="mt-6 flex gap-1.5">
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          className="w-2 h-2 rounded-full bg-primary-500 animate-bounce"
          style={{ animationDelay: `${i * 0.15}s` }}
        />
      ))}
    </div>
  </div>
);

export default LoadingScreen;
