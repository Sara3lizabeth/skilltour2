import React from 'react';
import { motion } from 'motion/react';
import { Target, Eye, Heart, ShieldCheck, Award, Users } from 'lucide-react';

export default function AboutPage() {
  return (
    <div className="flex flex-col bg-brand-bg text-brand-light">
      {/* Hero Header */}
      <section className="bg-brand-secondary py-32 px-6 text-center border-b border-brand-secondary">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-3xl mx-auto"
        >
          <div className="text-brand-primary text-xs font-black uppercase tracking-[0.3em] mb-6">Nuestra Filosofía</div>
          <h1 className="text-6xl md:text-7xl font-black tracking-tighter leading-none mb-8 text-brand-light">Empoderando <br /> Profesionales.</h1>
          <p className="text-xl text-brand-support leading-relaxed font-medium">
            Skilltour Academy es más que una plataforma; es un ecosistema técnico diseñado para transformar la curiosidad en competencias laborales de alto impacto.
          </p>
        </motion.div>
      </section>

      {/* MVV Section */}
      <section className="py-32 px-6 max-w-7xl mx-auto grid md:grid-cols-3 gap-12">
        <div className="p-12 bg-brand-secondary rounded-[40px] border border-brand-secondary hover:border-brand-primary/30 transition-all group">
          <div className="w-16 h-16 bg-brand-primary/10 rounded-2xl flex items-center justify-center mb-8 group-hover:scale-110 transition-transform">
            <Target className="w-8 h-8 text-brand-primary" />
          </div>
          <h3 className="text-2xl font-black mb-4">Misión</h3>
          <p className="text-brand-support leading-relaxed font-medium">
            Democratizar el acceso a la educación técnica de élite, eliminando barreras geográficas y económicas mediante tecnología educativa de vanguardia.
          </p>
        </div>

        <div className="p-12 bg-brand-secondary rounded-[40px] border border-brand-secondary hover:border-brand-primary/30 transition-all group">
          <div className="w-16 h-16 bg-brand-primary/10 rounded-2xl flex items-center justify-center mb-8 group-hover:scale-110 transition-transform">
            <Eye className="w-8 h-8 text-brand-primary" />
          </div>
          <h3 className="text-2xl font-black mb-4">Visión</h3>
          <p className="text-brand-support leading-relaxed font-medium">
            Consolidarnos como el referente global en capacitación técnica, donde cada lección sea un paso real hacia la independencia profesional.
          </p>
        </div>

        <div className="p-12 bg-brand-secondary rounded-[40px] border border-brand-secondary hover:border-brand-primary/30 transition-all group">
          <div className="w-16 h-16 bg-brand-primary/10 rounded-2xl flex items-center justify-center mb-8 group-hover:scale-110 transition-transform">
            <Heart className="w-8 h-8 text-brand-primary" />
          </div>
          <h3 className="text-2xl font-black mb-4">Valores</h3>
          <p className="text-brand-support leading-relaxed font-medium">
            Integridad, excelencia, innovación constante y compromiso absoluto con el éxito tangible de cada uno de nuestros estudiantes.
          </p>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-24 px-6 bg-gray-50 border-y border-gray-100">
        <div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          <div>
            <div className="text-4xl font-black text-blue-600 mb-2">12+</div>
            <div className="text-xs font-bold text-gray-400 uppercase tracking-widest">Carreras Técnicas</div>
          </div>
          <div>
            <div className="text-4xl font-black text-blue-600 mb-2">50k+</div>
            <div className="text-xs font-bold text-gray-400 uppercase tracking-widest">Estudiantes</div>
          </div>
          <div>
            <div className="text-4xl font-black text-blue-600 mb-2">94%</div>
            <div className="text-xs font-bold text-gray-400 uppercase tracking-widest">Empleabilidad</div>
          </div>
          <div>
            <div className="text-4xl font-black text-blue-600 mb-2">24/7</div>
            <div className="text-xs font-bold text-gray-400 uppercase tracking-widest">Soporte Alumno</div>
          </div>
        </div>
      </section>
    </div>
  );
}
