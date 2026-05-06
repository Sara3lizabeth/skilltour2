import React, { useState } from 'react';
import { motion } from 'motion/react';
import { BookOpen, GraduationCap, Award, ChevronRight, Play, Rocket, Shield, Users, Database } from 'lucide-react';
import { Link } from 'react-router-dom';
import { seedEducationData } from '../lib/seedData';
import { cn } from '../lib/utils';

export default function HomePage() {
  const [seeding, setSeeding] = useState(false);

  const handleSeed = async () => {
    setSeeding(true);
    await seedEducationData();
    setSeeding(false);
    alert('Cursos sembrados correctamente');
  };

  return (
    <div className="flex flex-col bg-brand-bg text-brand-light">
      {/* Dev Seed Button */}
      <div className="fixed bottom-8 right-8 z-50">
        <button 
          onClick={handleSeed}
          disabled={seeding}
          className="p-4 bg-brand-secondary border border-brand-secondary hover:border-brand-primary text-brand-light rounded-full shadow-2xl transition-all flex items-center gap-2 group"
          title="Sembrar datos iniciales"
        >
          <Database className={cn("w-5 h-5", seeding && "animate-spin")} />
          <span className="max-w-0 group-hover:max-w-xs overflow-hidden transition-all duration-500 whitespace-nowrap px-0 group-hover:px-2">Sembrar Cursos</span>
        </button>
      </div>

      {/* Hero Section */}
      <section className="relative pt-32 pb-48 px-6 overflow-hidden">
        <div className="absolute top-0 right-0 w-2/3 h-full bg-brand-primary/5 -skew-x-12 transform translate-x-1/4 z-0" />
        <div className="absolute bottom-0 left-0 w-1/3 h-1/2 bg-blue-500/5 blur-[120px] rounded-full z-0" />
        
        <div className="max-w-7xl mx-auto relative z-10">
          <div className="max-w-3xl">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-brand-primary/10 border border-brand-primary/20 text-brand-primary text-xs font-black uppercase tracking-widest mb-8"
            >
              <Rocket className="w-3 h-3" />
              Liderando la educación técnica
            </motion.div>
            
            <motion.h1 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-6xl md:text-8xl font-black tracking-tighter leading-[0.9] mb-8"
            >
              Domina las <br />
              <span className="text-brand-primary italic">Habilidades</span> <br />
              del Mañana.
            </motion.h1>
            
            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="text-xl text-brand-support leading-relaxed mb-12 max-w-xl"
            >
              Aprende informática, mecánica, medicina y más con nuestra plataforma inmersiva de alto rendimiento. Resultados reales para el mundo real.
            </motion.p>
            
            <div className="flex flex-wrap gap-4">
              <Link 
                to="/courses" 
                className="px-10 py-5 bg-brand-primary text-white font-black rounded-2xl hover:bg-brand-primary/90 transition-all shadow-xl shadow-brand-primary/20 flex items-center gap-3 group"
              >
                Explorar Cursos
                <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link 
                to="/about" 
                className="px-10 py-5 bg-brand-secondary border border-brand-secondary hover:border-brand-primary text-brand-light font-black rounded-2xl transition-all"
              >
                Conoce Skilltour
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Trust Badges */}
      <section className="py-12 bg-brand-secondary/30 backdrop-blur-sm border-y border-brand-secondary">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex flex-wrap justify-between items-center gap-12 opacity-50 grayscale hover:grayscale-0 transition-all text-brand-light font-black">
             <span className="text-2xl tracking-tighter">TECHCORP</span>
             <span className="text-2xl tracking-tighter">EDUGLOBAL</span>
             <span className="text-2xl tracking-tighter">MEDINSTITUTE</span>
             <span className="text-2xl tracking-tighter">FUTURESKILLS</span>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-32 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-3 gap-8">
            <div className="p-12 rounded-[40px] bg-brand-secondary border border-brand-secondary/50 hover:border-brand-primary/30 transition-all group">
              <div className="w-16 h-16 bg-brand-primary/10 rounded-2xl flex items-center justify-center mb-8 group-hover:scale-110 transition-transform">
                <Shield className="w-8 h-8 text-brand-primary" />
              </div>
              <h3 className="text-2xl font-black mb-4">Contenido Real</h3>
              <p className="text-brand-support leading-relaxed">Lecciones desarrolladas por expertos técnicos con teoría extensa y aplicaciones prácticas inmediatas.</p>
            </div>

            <div className="p-12 rounded-[40px] bg-brand-secondary border border-brand-secondary/50 hover:border-brand-primary/30 transition-all group">
              <div className="w-16 h-16 bg-brand-primary/10 rounded-2xl flex items-center justify-center mb-8 group-hover:scale-110 transition-transform">
                <Award className="w-8 h-8 text-brand-primary" />
              </div>
              <h3 className="text-2xl font-black mb-4">Certificación Elite</h3>
              <p className="text-brand-support leading-relaxed">Obtén insignias y certificados digitales validados que impulsan tu empleabilidad en el mercado actual.</p>
            </div>

            <div className="p-12 rounded-[40px] bg-brand-secondary border border-brand-secondary/50 hover:border-brand-primary/30 transition-all group">
              <div className="w-16 h-16 bg-brand-primary/10 rounded-2xl flex items-center justify-center mb-8 group-hover:scale-110 transition-transform">
                <Users className="w-8 h-8 text-brand-primary" />
              </div>
              <h3 className="text-2xl font-black mb-4">Comunidad Activa</h3>
              <p className="text-brand-support leading-relaxed">Únete a miles de profesionales. Comparte dudas, resuelve casos de estudio y crece de forma colaborativa.</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
