import React, { useEffect, useState, useRef } from 'react';
import { motion, AnimatePresence, type Variants } from 'framer-motion';

interface Step {
  id: string;
  label: string;
  time: number;
}

const STEPS: Step[] = [
  { id: 'reading', label: 'Reading your resume', time: 3 },
  { id: 'parsing', label: 'AI parsing content', time: 7 },
  { id: 'extracting', label: 'Extracting sections', time: 12 },
  { id: 'building', label: 'Building your profile', time: Infinity },
];

interface AIModalProcessingProps {
  isOpen: boolean;
  fileName: string;
  onComplete: () => void;
}

const CheckIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="20 6 9 17 4 12" />
  </svg>
);

const SpinnerIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10" strokeDasharray="31.4 31.4" strokeLinecap="round" />
  </svg>
);

const AIModalProcessing: React.FC<AIModalProcessingProps> = ({ isOpen, fileName, onComplete }) => {
  const [elapsed, setElapsed] = useState(0);
  const [completed, setCompleted] = useState(false);
  const startTimeRef = useRef<number | null>(null);

  useEffect(() => {
    if (!isOpen) {
      setElapsed(0);
      setCompleted(false);
      startTimeRef.current = null;
      return;
    }
    startTimeRef.current = Date.now();
    const timer = setInterval(() => {
      const e = Math.floor((Date.now() - startTimeRef.current!) / 1000);
      setElapsed(e);
      if (e >= 15) {
        setCompleted(true);
        clearInterval(timer);
      }
    }, 200);
    return () => clearInterval(timer);
  }, [isOpen]);

  useEffect(() => {
    if (!completed) return;
    const timeout = setTimeout(onComplete, 1000);
    return () => clearTimeout(timeout);
  }, [completed, onComplete]);

  const currentStepIndex = STEPS.findIndex((s) => elapsed < s.time);
  const clampIdx = currentStepIndex >= 0 ? currentStepIndex : STEPS.length - 1;

  const getStepStatus = (index: number): 'idle' | 'active' | 'done' => {
    if (index < clampIdx) return 'done';
    if (index === clampIdx) return 'active';
    return 'idle';
  };

  const progressPercent = completed ? 100 : Math.min((elapsed / 15) * 100, 100);

  const overlayVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1 },
  };

  const modalVariants: Variants = {
    hidden: { opacity: 0, scale: 0.92, y: 20 },
    visible: {
      opacity: 1,
      scale: 1,
      y: 0,
      transition: { type: 'spring', damping: 25, stiffness: 300 },
    },
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 z-[9999] flex items-center justify-center p-4 sm:p-6"
          variants={overlayVariants}
          initial="hidden"
          animate="visible"
          exit="hidden"
          transition={{ duration: 0.25 }}
        >
          {/* Backdrop */}
          <motion.div
            className="absolute inset-0 bg-[#05081c]/70 backdrop-blur-md"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          />

          {/* Modal */}
          <motion.div
            className="relative w-full max-w-sm sm:max-w-md rounded-2xl sm:rounded-3xl overflow-hidden shadow-2xl border border-white/[0.06]"
            variants={modalVariants}
            initial="hidden"
            animate="visible"
            exit="hidden"
          >
            {/* Navy gradient background */}
            <div className="absolute inset-0 bg-gradient-to-br from-[#0a0e27] via-[#111640] to-[#0d1235]" />

            {/* Subtle grain overlay */}
            <div className="absolute inset-0 opacity-[0.03] mix-blend-overlay pointer-events-none" style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox=\'0 0 256 256\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cfilter id=\'n\'%3E%3CfeTurbulence type=\'fractalNoise\' baseFrequency=\'0.9\' numOctaves=\'4\' stitchTiles=\'stitch\'/%3E%3C/filter%3E%3Crect width=\'100%25\' height=\'100%25\' filter=\'url(%23n)\'/%3E%3C/svg%3E")', backgroundSize: '256px 256px' }} />

            {/* Glow orbs */}
            <div className="absolute -top-20 -right-20 w-40 h-40 bg-purple-600/20 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute -bottom-20 -left-20 w-40 h-40 bg-blue-600/15 rounded-full blur-3xl pointer-events-none" />

            <div className="relative p-6 sm:p-8">
              {/* Close button */}
              <button
                onClick={onComplete}
                className="absolute top-3 right-3 sm:top-4 sm:right-4 w-7 h-7 flex items-center justify-center rounded-full bg-white/5 hover:bg-white/10 text-white/40 hover:text-white/70 transition-colors"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>

              {!completed ? (
                <>
                  {/* Glowing AI Icon */}
                  <div className="flex justify-center mb-5 sm:mb-6">
                    <div className="relative">
                      <motion.div
                        className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-gradient-to-br from-purple-500 via-purple-600 to-blue-600 flex items-center justify-center shadow-lg shadow-purple-600/30"
                        animate={{ scale: [1, 1.04, 1] }}
                        transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
                      >
                        <motion.div
                          animate={{ rotate: 360 }}
                          transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
                        >
                          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="sm:w-[30px] sm:h-[30px]">
                            <path d="M12 2a4 4 0 0 1 4 4c0 2-2 4-4 4s-4-2-4-4a4 4 0 0 1 4-4Z" />
                            <path d="M12 10v4" />
                            <path d="M12 18a2 2 0 1 0 0 4 2 2 0 0 0 0-4Z" />
                            <path d="M4.93 4.93a10 10 0 0 0 0 14.14" />
                            <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
                          </svg>
                        </motion.div>
                      </motion.div>
                      {/* Outer glow rings */}
                      <motion.div
                        className="absolute -inset-3 rounded-2xl bg-purple-500/20 blur-xl"
                        animate={{ opacity: [0.4, 0.7, 0.4], scale: [1, 1.08, 1] }}
                        transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
                      />
                      <motion.div
                        className="absolute -inset-1 rounded-2xl border border-purple-400/30"
                        animate={{ rotate: 360 }}
                        transition={{ duration: 12, repeat: Infinity, ease: 'linear' }}
                      />
                    </div>
                  </div>

                  {/* Title & Subtitle */}
                  <div className="text-center mb-6 sm:mb-8">
                    <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">AI is Processing</h2>
                    <p className="text-xs sm:text-sm text-white/50 mt-1.5 truncate max-w-[260px] mx-auto">
                      Analyzing {fileName}
                    </p>
                  </div>

                  {/* Progress bar */}
                  <div className="w-full h-1 bg-white/5 rounded-full overflow-hidden mb-6 sm:mb-7">
                    <motion.div
                      className="h-full bg-gradient-to-r from-purple-500 to-blue-500 rounded-full"
                      style={{ width: `${progressPercent}%` }}
                      transition={{ duration: 0.3 }}
                    />
                  </div>

                  {/* Steps */}
                  <div className="space-y-0">
                    {STEPS.map((step, i) => {
                      const status = getStepStatus(i);
                      return (
                        <div key={step.id} className="flex items-start gap-3 sm:gap-4">
                          {/* Connector line */}
                          <div className="flex flex-col items-center">
                            <div
                              className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center flex-shrink-0 transition-all duration-500 ${
                                status === 'done'
                                  ? 'bg-emerald-500/20'
                                  : status === 'active'
                                  ? 'bg-purple-500/20 ring-1 ring-purple-400/40'
                                  : 'bg-white/5'
                              }`}
                            >
                              {status === 'done' ? (
                                <motion.div
                                  initial={{ scale: 0, rotate: -90 }}
                                  animate={{ scale: 1, rotate: 0 }}
                                  transition={{ type: 'spring', damping: 15, stiffness: 200 }}
                                >
                                  <CheckIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-400" />
                                </motion.div>
                              ) : status === 'active' ? (
                                <motion.div
                                  animate={{ rotate: 360 }}
                                  transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                                >
                                  <SpinnerIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-purple-400" />
                                </motion.div>
                              ) : (
                                <div className="w-1.5 h-1.5 rounded-full bg-white/15" />
                              )}
                            </div>
                            {i < STEPS.length - 1 && (
                              <div
                                className={`w-px h-6 sm:h-7 transition-colors duration-500 ${
                                  status === 'done' ? 'bg-emerald-500/30' : 'bg-white/5'
                                }`}
                              />
                            )}
                          </div>
                          {/* Label */}
                          <div className="flex-1 min-w-0 pb-4 sm:pb-5" style={{ paddingBottom: i === STEPS.length - 1 ? 0 : undefined }}>
                            <p
                              className={`text-sm sm:text-[15px] font-medium transition-all duration-500 ${
                                status === 'done'
                                  ? 'text-emerald-300'
                                  : status === 'active'
                                  ? 'text-white'
                                  : 'text-white/25'
                              }`}
                            >
                              {step.label}
                            </p>
                            {status === 'active' && (
                              <motion.p
                                className="text-[11px] text-purple-400/60 mt-0.5"
                                initial={{ opacity: 0, y: -4 }}
                                animate={{ opacity: 1, y: 0 }}
                              >
                                Processing...
                              </motion.p>
                            )}
                            {status === 'done' && (
                              <motion.p
                                className="text-[11px] text-emerald-400/50 mt-0.5"
                                initial={{ opacity: 0, y: -4 }}
                                animate={{ opacity: 1, y: 0 }}
                              >
                                Completed
                              </motion.p>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </>
              ) : (
                /* Success State */
                <motion.div
                  className="py-4 sm:py-6"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.4 }}
                >
                  <div className="flex justify-center mb-5 sm:mb-6">
                    <div className="relative">
                      <motion.div
                        className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-gradient-to-br from-emerald-400 via-emerald-500 to-teal-500 flex items-center justify-center shadow-xl shadow-emerald-500/30"
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ type: 'spring', damping: 12, stiffness: 200, delay: 0.1 }}
                      >
                        <motion.div
                          initial={{ pathLength: 0 }}
                          animate={{ pathLength: 1 }}
                          transition={{ duration: 0.5, delay: 0.3 }}
                        >
                          <CheckIcon className="w-8 h-8 sm:w-10 sm:h-10 text-white" />
                        </motion.div>
                      </motion.div>
                      {/* Ripple rings */}
                      <motion.div
                        className="absolute -inset-2 rounded-full border-2 border-emerald-400/30"
                        initial={{ scale: 0.8, opacity: 0 }}
                        animate={{ scale: 1.3, opacity: 0 }}
                        transition={{ duration: 1.2, repeat: Infinity, ease: 'easeOut' }}
                      />
                      <motion.div
                        className="absolute -inset-3 rounded-full border border-emerald-400/15"
                        initial={{ scale: 0.8, opacity: 0 }}
                        animate={{ scale: 1.5, opacity: 0 }}
                        transition={{ duration: 1.6, repeat: Infinity, ease: 'easeOut', delay: 0.2 }}
                      />
                    </div>
                  </div>
                  <div className="text-center">
                    <motion.h2
                      className="text-2xl sm:text-3xl font-bold text-white tracking-tight"
                      initial={{ y: 10, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      transition={{ delay: 0.2 }}
                    >
                      Resume Ready!
                    </motion.h2>
                    <motion.p
                      className="text-sm text-white/60 mt-2"
                      initial={{ y: 10, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      transition={{ delay: 0.35 }}
                    >
                      Your resume has been parsed and is ready to edit.
                    </motion.p>
                  </div>
                  {/* Bottom dots */}
                  <div className="flex justify-center gap-1.5 mt-5 sm:mt-6">
                    {[...Array(5)].map((_, i) => (
                      <motion.div
                        key={i}
                        className="w-1.5 h-1.5 rounded-full bg-emerald-400/60"
                        initial={{ y: 0 }}
                        animate={{ y: [-4, 0, -4] }}
                        transition={{ duration: 0.8, repeat: Infinity, delay: i * 0.1 }}
                      />
                    ))}
                  </div>
                </motion.div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default AIModalProcessing;
