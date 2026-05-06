import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Mail, Phone, MapPin, Send, CheckCircle } from 'lucide-react';

export default function ContactPage() {
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-32 min-h-screen font-sans">
      <div className="grid lg:grid-cols-2 gap-24 items-start">
        <div>
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-brand-primary/10 border border-brand-primary/20 text-brand-primary text-[10px] font-black uppercase tracking-widest mb-8">
            Atención al Estudiante
          </div>
          <h1 className="text-5xl md:text-6xl font-black text-brand-light tracking-tighter leading-none mb-10">Conecta con <br /> <span className="text-brand-primary italic">Expertos.</span></h1>
          <p className="text-xl text-brand-support mb-16 leading-relaxed font-medium">
            ¿Dudas sobre el plan de estudios o asistencia técnica? Nuestro equipo interdisciplinario está disponible para asegurar tu continuidad académica.
          </p>

          <div className="space-y-10">
            <div className="flex items-center gap-8">
              <div className="w-16 h-16 rounded-[24px] bg-brand-secondary border border-brand-secondary flex items-center justify-center shadow-2xl">
                <Mail className="w-7 h-7 text-brand-primary" />
              </div>
              <div>
                <div className="text-[10px] font-black text-brand-support uppercase tracking-[0.2em] mb-2">Canal Digital</div>
                <div className="text-xl font-black text-brand-light">saraelizabethparedesperez@gmail.com</div>
              </div>
            </div>

            <div className="flex items-center gap-8">
              <div className="w-16 h-16 rounded-[24px] bg-brand-secondary border border-brand-secondary flex items-center justify-center shadow-2xl">
                <Phone className="w-7 h-7 text-brand-primary" />
              </div>
              <div>
                <div className="text-[10px] font-black text-brand-support uppercase tracking-[0.2em] mb-2">Canal Telefónico</div>
                <div className="text-xl font-black text-brand-light">829 857 2943</div>
              </div>
            </div>
          </div>
        </div>

        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="bg-brand-secondary p-12 rounded-[48px] border border-brand-secondary/50 shadow-2xl relative"
        >
          <div className="absolute -top-12 -right-12 w-32 h-32 bg-brand-primary/10 blur-3xl rounded-full" />
          
          {submitted ? (
            <div className="py-24 text-center">
              <div className="w-24 h-24 bg-brand-primary/10 rounded-full flex items-center justify-center mx-auto mb-8 animate-bounce">
                 <CheckCircle className="w-12 h-12 text-brand-primary" />
              </div>
              <h3 className="text-3xl font-black text-brand-light mb-4">Ticket de Soporte Creado</h3>
              <p className="text-brand-support font-medium">Hemos recibido tu consulta. Un especialista técnico te responderá en breve.</p>
              <button 
                onClick={() => setSubmitted(false)}
                className="mt-12 text-brand-primary font-black uppercase tracking-widest text-xs hover:underline"
              >
                Nuevo Mensaje
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-8">
              <div className="grid grid-cols-2 gap-8">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-brand-support uppercase tracking-widest ml-4">Nombre</label>
                  <input type="text" placeholder="Ej. Alex" required className="w-full p-5 bg-brand-bg border border-brand-secondary rounded-2xl outline-none focus:border-brand-primary/50 text-brand-light font-bold transition-all" />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-brand-support uppercase tracking-widest ml-4">Email</label>
                  <input type="email" placeholder="ejemplo@box.com" required className="w-full p-5 bg-brand-bg border border-brand-secondary rounded-2xl outline-none focus:border-brand-primary/50 text-brand-light font-bold transition-all" />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-brand-support uppercase tracking-widest ml-4">Asunto del Ticket</label>
                <input type="text" placeholder="¿Cómo podemos ayudarte?" required className="w-full p-5 bg-brand-bg border border-brand-secondary rounded-2xl outline-none focus:border-brand-primary/50 text-brand-light font-bold transition-all" />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-brand-support uppercase tracking-widest ml-4">Mensaje Detallado</label>
                <textarea placeholder="Explica tu situación..." required className="w-full p-5 bg-brand-bg border border-brand-secondary rounded-2xl outline-none focus:border-brand-primary/50 text-brand-light font-bold transition-all h-48 resize-none"></textarea>
              </div>
              <button 
                type="submit"
                className="w-full py-6 bg-brand-primary text-white font-black rounded-2xl hover:bg-brand-primary/90 transition-all shadow-xl shadow-brand-primary/20 flex items-center justify-center gap-4 group uppercase tracking-widest text-sm"
              >
                Enviar Solicitud
                <Send className="w-5 h-5 group-hover:-translate-y-1 group-hover:translate-x-1 transition-transform" />
              </button>
            </form>
          )}
        </motion.div>
      </div>
    </div>
  );
}
