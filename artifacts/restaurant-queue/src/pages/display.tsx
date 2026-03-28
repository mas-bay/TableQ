import { useGetQueueSummary } from "@workspace/api-client-react";
import { useAudioNotification } from "@/hooks/use-audio-notification";
import { Utensils } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function DisplayMode() {
  const { data: summaries = [] } = useGetQueueSummary();

  // Extract currently called numbers for the audio hook
  const currentNumbers = summaries.reduce((acc, curr) => {
    acc[curr.tableTypeId] = curr.currentlyCalledNumber;
    return acc;
  }, {} as Record<number, number | null>);

  // Hook handles playing sound when values change
  useAudioNotification(currentNumbers);

  return (
    <div className="min-h-screen bg-[#0F1115] text-white p-8 overflow-hidden flex flex-col dark">
      {/* Header */}
      <header className="flex items-center justify-between border-b border-white/10 pb-6 mb-12">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-primary flex items-center justify-center shadow-lg shadow-primary/40">
            <Utensils className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-5xl font-display font-bold tracking-tight">TableQ</h1>
        </div>
        <div className="text-right">
          <p className="text-2xl text-white/60 font-medium">Now Serving</p>
          <p className="text-xl text-primary mt-1">Please approach the host</p>
        </div>
      </header>

      {/* Grid */}
      <div className="flex-1 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        {summaries.map((summary) => (
          <div key={summary.tableTypeId} className="bg-white/5 rounded-3xl border border-white/10 p-8 flex flex-col relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-primary to-accent opacity-50" />
            
            <h2 className="text-3xl font-display font-semibold text-white/80 mb-2">
              {summary.tableTypeName}
            </h2>
            <p className="text-white/40 mb-12">Up to {summary.capacity} pax</p>
            
            <div className="flex-1 flex flex-col items-center justify-center">
              <AnimatePresence mode="wait">
                {summary.currentlyCalledNumber ? (
                  <motion.div
                    key={summary.currentlyCalledNumber}
                    initial={{ scale: 0.5, opacity: 0, y: 20 }}
                    animate={{ scale: 1, opacity: 1, y: 0 }}
                    exit={{ scale: 1.5, opacity: 0, filter: "blur(10px)" }}
                    transition={{ type: "spring", stiffness: 300, damping: 25 }}
                    className="text-center"
                  >
                    <p className="text-sm font-bold tracking-[0.2em] text-primary uppercase mb-4">Queue Number</p>
                    <p className="text-8xl sm:text-9xl font-display font-bold text-white drop-shadow-[0_0_30px_rgba(255,255,255,0.3)]">
                      {summary.currentlyCalledNumber}
                    </p>
                  </motion.div>
                ) : (
                  <motion.div
                    key="empty"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="text-white/20 text-4xl font-display"
                  >
                    --
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <div className="mt-8 pt-6 border-t border-white/10 flex justify-between items-center text-lg">
              <span className="text-white/50">Waiting:</span>
              <span className="font-bold">{summary.waitingCount}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
