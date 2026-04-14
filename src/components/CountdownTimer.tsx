import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

export default function CountdownTimer() {
  const targetDate = new Date('2027-02-17T08:00:00').getTime();
  
  const calculateTimeLeft = (): TimeLeft => {
    const now = new Date().getTime();
    const difference = targetDate - now;
    
    if (difference <= 0) {
      return { days: 0, hours: 0, minutes: 0, seconds: 0 };
    }
    
    return {
      days: Math.floor(difference / (1000 * 60 * 60 * 24)),
      hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
      minutes: Math.floor((difference / 1000 / 60) % 60),
      seconds: Math.floor((difference / 1000) % 60)
    };
  };

  const [timeLeft, setTimeLeft] = useState<TimeLeft>(calculateTimeLeft());

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(calculateTimeLeft());
    }, 1000);
    
    return () => clearInterval(timer);
  }, []);

  const Digit = ({ value }: { value: string }) => (
    <div className="relative h-10 md:h-24 w-[0.8em] flex justify-center items-center font-display text-2xl md:text-8xl text-dark-gray tabular-nums overflow-hidden bg-white border border-gold/30 md:border-2 rounded-lg md:rounded-xl shadow-[inset_0_1px_2px_rgba(0,0,0,0.05)]">
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={value}
          initial={{ y: "100%" }}
          animate={{ y: "0%" }}
          exit={{ y: "-100%" }}
          transition={{ 
            duration: 0.4, 
            ease: [0.4, 0, 0.2, 1]
          }}
          className="absolute flex items-center justify-center w-full h-full"
        >
          {value}
        </motion.span>
      </AnimatePresence>
      <div className="absolute top-1/2 left-0 right-0 h-px bg-dark-gray/5 z-20" />
    </div>
  );

  const TimeUnit = ({ value, label }: { value: number, label: string }) => {
    const digits = value.toString().padStart(2, '0').split('');
    
    return (
      <div className="flex flex-col items-center px-1 md:px-4">
        <div className="flex gap-0.5 md:gap-2">
          {digits.map((digit, idx) => (
            <Digit key={idx} value={digit} />
          ))}
        </div>
        <span className="text-[8px] md:text-xs font-bold text-dark-gray/40 uppercase tracking-[0.2em] md:tracking-[0.4em] mt-2 md:mt-3">
          {label}
        </span>
      </div>
    );
  };

  return (
    <div className="relative py-12 md:py-20 overflow-hidden bg-paper border-y border-gold/10">
      <div className="max-w-7xl mx-auto px-4 relative z-10">
        <div className="flex flex-col xl:flex-row items-center justify-center gap-8 md:gap-12 xl:gap-24">
          <div className="text-center xl:text-left">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <span className="text-gold font-bold tracking-[0.4em] md:tracking-[0.6em] text-[10px] md:text-xs uppercase mb-2 md:mb-4 block">L'expédition commence dans</span>
              <h3 className="font-display text-3xl md:text-5xl font-bold text-dark-gray uppercase tracking-tight leading-none">
                CAP SUR <br />
                <span className="text-gold italic">MARRAKECH 2027</span>
              </h3>
            </motion.div>
          </div>
          
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="flex items-center gap-1 md:gap-4"
          >
            <TimeUnit value={timeLeft.days} label="Jours" />
            <div className="text-xl md:text-4xl font-bold text-gold/30 mt-[-15px] md:mt-[-30px]">:</div>
            <TimeUnit value={timeLeft.hours} label="Heures" />
            <div className="text-xl md:text-4xl font-bold text-gold/30 mt-[-15px] md:mt-[-30px]">:</div>
            <TimeUnit value={timeLeft.minutes} label="Minutes" />
            <div className="text-xl md:text-4xl font-bold text-gold/30 mt-[-15px] md:mt-[-30px]">:</div>
            <TimeUnit value={timeLeft.seconds} label="Secondes" />
          </motion.div>
        </div>
      </div>
    </div>
  );
}
