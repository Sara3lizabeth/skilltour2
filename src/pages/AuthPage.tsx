import React, { useState } from 'react';
import { auth, googleProvider, db } from '../lib/firebase';
import { signInWithPopup, signInWithEmailAndPassword, createUserWithEmailAndPassword, GithubAuthProvider } from 'firebase/auth';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { Mail, Lock, User, Github, ChevronRight, Rocket } from 'lucide-react';
import { syncUserProfile } from '../lib/firestoreUtils';

export default function AuthPage() {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      let userCredential;
      if (isLogin) {
        userCredential = await signInWithEmailAndPassword(auth, email, password);
      } else {
        userCredential = await createUserWithEmailAndPassword(auth, email, password);
      }
      await syncUserProfile(userCredential.user);
      navigate('/');
    } catch (err: any) {
      if (err.code === 'auth/unauthorized-domain') {
        setError('Dominio no autorizado. Añade este dominio en la consola de Firebase.');
      } else {
        setError(err.message);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = async () => {
    setError('');
    setLoading(true);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      await syncUserProfile(result.user);
      navigate('/');
    } catch (err: any) {
      if (err.code === 'auth/unauthorized-domain') {
        setError('Dominio no autorizado. Añade este dominio en la consola de Firebase.');
      } else {
        setError(err.message);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGithub = async () => {
    setError('');
    setLoading(true);
    const githubProvider = new GithubAuthProvider();
    try {
      const result = await signInWithPopup(auth, githubProvider);
      await syncUserProfile(result.user);
      navigate('/');
    } catch (err: any) {
      if (err.code === 'auth/unauthorized-domain') {
        setError('Dominio no autorizado. Añade este dominio en la consola de Firebase.');
      } else {
        setError(err.message);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-brand-bg">
      <div className="absolute top-0 right-0 w-1/2 h-full bg-brand-primary/5 -skew-x-12 z-0" />
      
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-md w-full bg-brand-secondary rounded-[40px] shadow-2xl border border-brand-secondary/50 overflow-hidden relative z-10"
      >
        <div className="p-12">
          <div className="flex flex-col items-center mb-12">
            <div className="w-20 h-20 rounded-3xl bg-brand-primary flex items-center justify-center mb-8 shadow-2xl shadow-brand-primary/30">
              <Rocket className="w-10 h-10 text-white" />
            </div>
            <h1 className="text-4xl font-black text-brand-light tracking-tighter leading-none mb-4 text-center">
              {isLogin ? 'Bienvenido de nuevo' : 'Únete a la élite'}
            </h1>
            <p className="text-brand-support text-center text-sm font-medium">
              {isLogin ? 'Ingresa para continuar tu formación técnica.' : 'Comienza hoy tu camino al dominio profesional.'}
            </p>
          </div>

          <form onSubmit={handleAuth} className="space-y-6">
            {!isLogin && (
              <div className="relative">
                <User className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-brand-support" />
                <input 
                  type="text" 
                  placeholder="Nombre completo"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full pl-14 pr-6 py-4 bg-brand-bg border border-brand-secondary rounded-2xl focus:border-brand-primary/50 outline-none transition-all text-brand-light font-bold"
                  required={!isLogin}
                />
              </div>
            )}
            <div className="relative">
              <Mail className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-brand-support" />
              <input 
                type="email" 
                placeholder="Correo corporativo"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-14 pr-6 py-4 bg-brand-bg border border-brand-secondary rounded-2xl focus:border-brand-primary/50 outline-none transition-all text-brand-light font-bold"
                required
              />
            </div>
            <div className="relative">
              <Lock className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-brand-support" />
              <input 
                type="password" 
                placeholder="Contraseña segura"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-14 pr-6 py-4 bg-brand-bg border border-brand-secondary rounded-2xl focus:border-brand-primary/50 outline-none transition-all text-brand-light font-bold"
                required
              />
            </div>

            {error && <p className="text-brand-primary text-xs font-black text-center uppercase tracking-widest">{error}</p>}

            <button 
              type="submit"
              className="w-full py-5 bg-brand-primary text-white font-black rounded-2xl hover:bg-brand-primary/90 transition-all shadow-xl shadow-brand-primary/20 flex items-center justify-center gap-3 group"
            >
              {isLogin ? 'Acceder al Panel' : 'Registrar Cuenta'}
              <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </button>
          </form>

          <div className="relative my-10">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-brand-bg/50"></div>
            </div>
            <div className="relative flex justify-center text-[10px] uppercase tracking-[0.3em] font-black">
              <span className="bg-brand-secondary px-6 text-brand-support">O continuar con</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-6">
            <button 
              onClick={handleGoogle}
              disabled={loading}
              className="flex items-center justify-center gap-3 py-4 bg-brand-bg border border-brand-secondary rounded-2xl hover:border-brand-primary/30 disabled:opacity-50 transition-all font-black text-brand-light text-xs uppercase tracking-widest"
            >
              <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" className="w-4 h-4" alt="Google" />
              Google
            </button>
            <button 
              onClick={handleGithub}
              disabled={loading}
              className="flex items-center justify-center gap-3 py-4 bg-brand-bg border border-brand-secondary rounded-2xl hover:border-brand-primary/30 disabled:opacity-50 transition-all font-black text-brand-light text-xs uppercase tracking-widest"
            >
              <Github className="w-4 h-4" />
              GitHub
            </button>
          </div>
        </div>

        <div className="p-10 bg-brand-bg/30 border-t border-brand-secondary/50 text-center">
          <p className="text-sm font-bold text-brand-support">
            {isLogin ? '¿Eres nuevo aquí?' : '¿Ya tienes una cuenta?'}
            <button 
              onClick={() => setIsLogin(!isLogin)}
              className="ml-3 text-brand-primary font-black hover:underline uppercase tracking-widest text-xs"
            >
              {isLogin ? 'Crea tu perfil' : 'Inicia sesión'}
            </button>
          </p>
        </div>
      </motion.div>
    </div>
  );
}
