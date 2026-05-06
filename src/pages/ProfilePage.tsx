import React, { useState, useEffect } from 'react';
import { UserProfile, UserProgress } from '../types';
import { auth, db } from '../lib/firebase';
import { doc, updateDoc, collection, query, where, getDocs, onSnapshot } from 'firebase/firestore';
import { motion, AnimatePresence } from 'motion/react';
import { User, Mail, Shield, Calendar, Edit2, Check, X, Camera, Award, Star, Settings, Image as ImageIcon, Upload, Loader2 } from 'lucide-react';
import { cn } from '../lib/utils';

export default function ProfilePage({ profile }: { profile: UserProfile | null }) {
  const [isEditing, setIsEditing] = useState(false);
  const [isEditingPhoto, setIsEditingPhoto] = useState(false);
  const [displayName, setDisplayName] = useState(profile?.displayName || '');
  const [photoURL, setPhotoURL] = useState(profile?.photoURL || '');
  const [previewURL, setPreviewURL] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [stats, setStats] = useState({ lessons: 0, courses: 0 });

  const fileInputRef = React.useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (profile) {
      setDisplayName(profile.displayName);
      setPhotoURL(profile.photoURL);
    }
  }, [profile]);

  useEffect(() => {
    if (!profile) return;

    // Listen to real-time progress updates
    const q = query(collection(db, 'progress'), where('userId', '==', profile.uid));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      let totalLessons = 0;
      let totalCourses = 0;
      
      snapshot.docs.forEach(doc => {
        const data = doc.data() as UserProgress;
        totalLessons += data.completedLessons.length;
        if (data.isFinished) totalCourses += 1;
      });
      
      setStats({ lessons: totalLessons, courses: totalCourses });
    });

    return () => unsubscribe();
  }, [profile]);

  if (!profile) return null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 1024 * 1024) { // 1MB limit for Base64 in Firestore document
        alert('La imagen es demasiado grande. Por favor selecciona una de menos de 1MB.');
        return;
      }

      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result as string;
        setPreviewURL(result);
        setPhotoURL(result);
        setIsEditingPhoto(true);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleUpdate = async () => {
    setLoading(true);
    try {
      await updateDoc(doc(db, 'users', profile.uid), { 
        displayName,
        photoURL 
      });
      setIsEditing(false);
      setIsEditingPhoto(false);
      setPreviewURL(null);
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 3000);
    } catch (err) {
      console.error(err);
    }
    setLoading(false);
  };

  return (
    <div className="max-w-5xl mx-auto px-6 py-24 min-h-screen">
      <input 
        type="file" 
        ref={fileInputRef} 
        onChange={handleFileChange} 
        accept="image/*" 
        className="hidden" 
      />
      
      <div className="bg-brand-secondary rounded-[48px] shadow-2xl border border-brand-secondary/50 overflow-hidden">
        {/* Profile Header Background */}
        <div className="h-64 bg-brand-primary relative overflow-hidden">
          <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)', backgroundSize: '32px 32px' }} />
          
          <div className="absolute -bottom-16 left-12 z-20">
            <div className="relative group">
              <div className="w-52 h-52 rounded-[40px] border-[12px] border-brand-secondary bg-brand-bg flex items-center justify-center overflow-hidden shadow-2xl transition-all group-hover:scale-[1.02]">
                {(previewURL || profile.photoURL) ? (
                  <img src={previewURL || profile.photoURL} alt="Avatar" className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-brand-bg">
                    <User className="w-24 h-24 text-brand-support" />
                  </div>
                )}
              </div>
              <button 
                onClick={() => fileInputRef.current?.click()}
                className="absolute bottom-4 right-4 p-4 bg-brand-primary text-white rounded-2xl shadow-2xl transition-all hover:scale-110 active:scale-95 group-hover:rotate-6 z-30"
              >
                <Camera className="w-6 h-6" />
              </button>
            </div>
          </div>
        </div>

        <div className="pt-40 pb-16 px-8 md:px-16 overflow-visible">
          {/* Success Notification */}
          <AnimatePresence>
            {showSuccess && (
              <motion.div 
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="fixed top-24 right-8 z-[200] bg-green-500 text-white px-6 py-4 rounded-2xl shadow-2xl flex items-center gap-3 font-black uppercase tracking-widest text-xs"
              >
                <Check className="w-5 h-5" />
                Perfil Actualizado Correctamente
              </motion.div>
            )}
          </AnimatePresence>

          {/* Photo Editing Confirmation UI */}
          <AnimatePresence>
            {isEditingPhoto && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="mb-12 p-8 bg-brand-bg/50 rounded-3xl border border-brand-primary/20 overflow-hidden"
              >
                <div className="flex flex-col gap-4">
                  <div className="flex items-center gap-3 text-brand-primary text-xs font-black uppercase tracking-widest mb-2">
                    <Upload className="w-4 h-4" />
                    Confirmar Nueva Imagen de Perfil
                  </div>
                  <div className="flex gap-4">
                    <div className="w-16 h-16 rounded-xl overflow-hidden border-2 border-brand-primary">
                      <img src={photoURL} alt="Preview" className="w-full h-full object-cover" />
                    </div>
                    <div className="flex-grow flex items-center gap-4">
                      <button 
                        onClick={handleUpdate}
                        disabled={loading}
                        className="px-8 py-3 bg-brand-primary text-white font-black rounded-xl hover:bg-brand-primary/90 transition-all shadow-xl shadow-brand-primary/20 flex items-center gap-2"
                      >
                        {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                        {loading ? 'Guardando...' : 'Confirmar Imagen'}
                      </button>
                      <button 
                        onClick={() => {
                          setIsEditingPhoto(false);
                          setPreviewURL(null);
                          setPhotoURL(profile.photoURL);
                        }}
                        className="px-6 py-3 bg-brand-secondary text-brand-support font-bold rounded-xl hover:text-brand-light transition-all"
                      >
                        Cancelar
                      </button>
                    </div>
                  </div>
                  <p className="text-[10px] text-brand-support font-medium">La imagen se ha procesado correctamente para su uso en la plataforma.</p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="flex flex-col lg:flex-row justify-between items-start gap-12 mb-16">
            <div className="flex-grow w-full lg:w-auto">
              <div className="flex flex-col gap-4">
                {isEditing ? (
                  <div className="flex flex-col sm:flex-row items-center gap-4">
                    <input 
                      type="text"
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      className="text-4xl md:text-5xl font-black text-brand-light bg-brand-bg border border-brand-secondary rounded-2xl px-6 py-4 focus:border-brand-primary/50 outline-none w-full max-w-xl transition-all"
                    />
                    <div className="flex gap-2 w-full sm:w-auto">
                      <button 
                        onClick={handleUpdate}
                        disabled={loading}
                        className="flex-grow sm:flex-none p-5 bg-green-500 text-white rounded-2xl hover:bg-green-600 shadow-xl shadow-green-500/20"
                      >
                        <Check className="w-6 h-6" />
                      </button>
                      <button 
                        onClick={() => {
                          setIsEditing(false);
                          setDisplayName(profile.displayName);
                        }}
                        className="flex-grow sm:flex-none p-5 bg-brand-bg text-brand-support rounded-2xl hover:text-brand-light border border-brand-secondary"
                      >
                        <X className="w-6 h-6" />
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center gap-6">
                    <h1 className="text-4xl md:text-6xl font-black text-brand-light tracking-tighter leading-none">{profile.displayName}</h1>
                    <button 
                      onClick={() => setIsEditing(true)}
                      className="p-4 text-brand-support hover:text-brand-primary transition-all bg-brand-bg rounded-2xl border border-brand-secondary shadow-xl"
                      title="Editar Nombre"
                    >
                      <Edit2 className="w-6 h-6" />
                    </button>
                  </div>
                )}
                
                <div className="flex flex-wrap gap-8">
                  <div className="flex items-center gap-3 text-brand-support font-bold uppercase tracking-widest text-[10px]">
                    <Mail className="w-4 h-4 text-brand-primary" />
                    {profile.email}
                  </div>
                  <div className="flex items-center gap-3 text-brand-support font-bold uppercase tracking-widest text-[10px]">
                    <Calendar className="w-4 h-4 text-brand-primary" />
                    Unido el {new Date(profile.createdAt).toLocaleDateString()}
                  </div>
                </div>
              </div>
            </div>

            <div className={cn(
              "px-8 py-3 rounded-full text-[10px] font-black uppercase tracking-[0.3em] flex items-center gap-3 shadow-2xl self-start lg:self-center",
              profile.role === 'admin' ? "bg-brand-primary text-white" : "bg-brand-bg text-brand-primary border border-brand-primary/20"
            )}>
              <Shield className="w-4 h-4" />
              {profile.role === 'admin' ? 'Acceso Administrador' : 'Perfil de Alumno'}
            </div>
          </div>

          <div className="grid lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 grid md:grid-cols-2 gap-8">
              <motion.div 
                whileHover={{ y: -5 }}
                className="p-10 bg-brand-bg rounded-[40px] border border-brand-secondary flex flex-col justify-center gap-4 transition-all hover:border-brand-primary/30"
              >
                 <div className="w-16 h-16 rounded-2xl bg-brand-primary/10 flex items-center justify-center mb-4">
                   <Star className="w-8 h-8 text-brand-primary" />
                 </div>
                 <h3 className="text-4xl font-black text-brand-light">{stats.lessons}</h3>
                 <p className="text-brand-support font-black uppercase tracking-widest text-[10px]">Lecciones Superadas</p>
              </motion.div>

              <motion.div 
                whileHover={{ y: -5 }}
                className="p-10 bg-brand-bg rounded-[40px] border border-brand-secondary flex flex-col justify-center gap-4 transition-all hover:border-brand-primary/30"
              >
                 <div className="w-16 h-16 rounded-2xl bg-brand-primary/10 flex items-center justify-center mb-4">
                   <Award className="w-8 h-8 text-brand-primary" />
                 </div>
                 <h3 className="text-4xl font-black text-brand-light">{stats.courses}</h3>
                 <p className="text-brand-support font-black uppercase tracking-widest text-[10px]">Certificados Elite</p>
              </motion.div>
            </div>

            <div className="p-10 bg-brand-bg rounded-[40px] border border-dashed border-brand-secondary/50 flex flex-col items-center justify-center text-center">
              <div className="w-16 h-16 rounded-full bg-brand-secondary flex items-center justify-center mb-6">
                <Settings className="w-8 h-8 text-brand-support opacity-30" />
              </div>
              <h4 className="text-brand-light font-black mb-2 uppercase tracking-widest text-[10px]">Gestión Académica</h4>
              <p className="text-brand-support text-[10px] font-bold leading-relaxed px-4">
                Tus datos de progreso se sincronizan automáticamente con la central de Skilltour.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
