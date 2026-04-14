import React from 'react';
import { motion } from 'motion/react';
import { PieChart, Wallet, TrendingDown, Fuel, Shield, Heart } from 'lucide-react';

export default function Budget() {
  const items = [
    { name: "Inscription & Logistique", value: "3 600 €", icon: <Wallet size={16} /> },
    { name: "Achat & Prépa 4L", value: "3 000 €", icon: <TrendingDown size={16} /> },
    { name: "Frais de route (Essence/Péages)", value: "1 500 €", icon: <Fuel size={16} /> },
    { name: "Équipement & Com", value: "600 €", icon: <PieChart size={16} /> },
    { name: "Assurance", value: "500 €", icon: <Shield size={16} /> },
    { name: "Dons Solidaires", value: "300 €", icon: <Heart size={16} /> },
  ];

  return (
    <section className="py-24 bg-dark-gray text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="font-display text-4xl md:text-5xl font-bold mb-8">
              Transparence <span className="text-gold">Financière</span>
            </h2>
            <p className="text-white/60 mb-10 text-lg leading-relaxed">
              Un budget maîtrisé de 9 500 € pour garantir la réussite du projet. 
              L'expertise mécanique de Cédric nous permet d'économiser les frais de main-d'œuvre.
            </p>
            
            <div className="space-y-4">
              {items.map((item, index) => (
                <div key={item.name} className="flex items-center justify-between p-4 bg-white/5 rounded-xl border border-white/10">
                  <div className="flex items-center">
                    <span className="text-gold mr-3">{item.icon}</span>
                    <span className="text-sm font-medium">{item.name}</span>
                  </div>
                  <span className="font-bold text-gold">{item.value}</span>
                </div>
              ))}
            </div>
          </motion.div>

          <div className="relative flex justify-center">
            <div className="w-64 h-64 sm:w-80 sm:h-80 rounded-full border-[12px] sm:border-[20px] border-gold flex flex-col items-center justify-center bg-white/5 shadow-[0_0_50px_rgba(212,175,55,0.2)]">
              <span className="text-sm uppercase tracking-widest text-white/40 mb-2">Total</span>
              <span className="text-4xl sm:text-5xl font-black text-white">9 500 €</span>
            </div>
            
            {/* Optimization Badge */}
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              whileInView={{ opacity: 1, scale: 1 }}
              className="absolute -bottom-10 bg-gold text-dark-gray p-6 rounded-2xl shadow-xl max-w-xs text-center"
            >
              <p className="font-bold text-sm">
                Optimisation : Coût de main-d'œuvre mécanique = 0 € grâce à l'expertise de Cédric.
              </p>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
