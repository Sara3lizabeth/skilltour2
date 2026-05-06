import React, { useState, useEffect } from 'react';
import { HashRouter as Router, Routes, Route, Link, useNavigate, Navigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { 
  BookOpen, 
  LayoutDashboard, 
  User as UserIcon, 
  Settings, 
  LogOut, 
  LogIn,
  GraduationCap,
  Award,
  ChevronRight,
  Home as HomeIcon,
  Menu,
  X,
  Users,
  Mail,
  Rocket
} from 'lucide-react';
import { auth, db } from './lib/firebase';
import { useAuthState } from 'react-firebase-hooks/auth';
import { doc, getDoc, setDoc, updateDoc, onSnapshot, collection, getDocs, query, limit } from 'firebase/firestore';
import { UserProfile } from './types';
import { cn } from './lib/utils';
import { seedEducationData } from './lib/seedData';
import { runAutoMigration } from './lib/autoMigration';

// Pages
import HomePage from './pages/HomePage';
import AboutPage from './pages/AboutPage';
import ContactPage from './pages/ContactPage';
import CoursesPage from './pages/CoursesPage';
import CourseDetailPage from './pages/CourseDetailPage';
import AdminDashboard from './pages/AdminDashboard';
import AdminCourseEditor from './pages/AdminCourseEditor';
import ProgressPage from './pages/ProgressPage';
import MyCoursesPage from './pages/MyCoursesPage';
import ProfilePage from './pages/ProfilePage';
import AuthPage from './pages/AuthPage';
import CertificatePage from './pages/CertificatePage';

export default function App() {
  const [user, loading] = useAuthState(auth);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [profileLoading, setProfileLoading] = useState(true);
  const seedingRef = React.useRef(false);

  useEffect(() => {
    // Auto-seed courses if none exist - Attempt for any signed-in user to ensure platform is ready
    if (user && profile && !seedingRef.current) {
      seedingRef.current = true;
      const checkAndSeed = async () => {
        try {
          await seedEducationData();
          // Trigger silent migration if existing data is old
          runAutoMigration();
        } catch (err) {
          console.error("Skilltour: Auto-seed attempt failed:", err);
        }
      };
      checkAndSeed();
    }
  }, [user, profile]);

  useEffect(() => {
    let unsubscribeProfile: () => void = () => {};

    if (user) {
      setProfileLoading(true);
      const docRef = doc(db, 'users', user.uid);
      
      unsubscribeProfile = onSnapshot(docRef, async (docSnap) => {
        if (docSnap.exists()) {
          const data = docSnap.data() as UserProfile;
          const isAdminEmail = user.email === 'saraelizabethparedesperez@gmail.com' || user.email === 'tritype461@gmail.com';
          
          if (isAdminEmail && data.role !== 'admin') {
            await updateDoc(docRef, { role: 'admin' });
            // The snapshot listener will trigger again after updateDoc
          } else {
            setProfile(data);
            setProfileLoading(false);
          }
        } else {
          const isAdminEmail = user.email === 'saraelizabethparedesperez@gmail.com' || user.email === 'tritype461@gmail.com';
          const newProfile: UserProfile = {
            uid: user.uid,
            email: user.email || '',
            displayName: user.displayName || 'Estudiante',
            photoURL: user.photoURL || '',
            role: isAdminEmail ? 'admin' : 'student',
            createdAt: new Date().toISOString()
          };
          await setDoc(docRef, newProfile);
          // Snapshot listener will handle the update
        }
      });
    } else {
      setProfile(null);
      setProfileLoading(false);
    }

    return () => unsubscribeProfile();
  }, [user]);

  if (loading || profileLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-brand-bg">
        <motion.div 
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          className="w-10 h-10 border-4 border-brand-primary border-t-transparent rounded-full"
        />
      </div>
    );
  }

  return (
    <Router>
      <div className="min-h-screen bg-brand-bg flex flex-col font-sans text-brand-light">
        <Navbar user={user} profile={profile} />
        
        <main className="flex-grow">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/auth" element={user ? <Navigate to="/" /> : <AuthPage />} />
            <Route path="/courses" element={<CoursesPage />} />
            <Route path="/courses/:courseId" element={user ? <CourseDetailPage profile={profile} /> : <Navigate to="/auth" />} />
            <Route path="/certificate/:certificateId" element={<CertificatePage />} />
            <Route path="/my-courses" element={user ? <MyCoursesPage profile={profile} /> : <Navigate to="/auth" />} />
            <Route path="/progress" element={user ? <ProgressPage profile={profile} /> : <Navigate to="/auth" />} />
            <Route path="/profile" element={user ? <ProfilePage profile={profile} /> : <Navigate to="/auth" />} />
            <Route path="/admin" element={profile?.role === 'admin' ? <AdminDashboard /> : <Navigate to="/" />} />
            <Route path="/admin/courses/:courseId" element={profile?.role === 'admin' ? <AdminCourseEditor /> : <Navigate to="/" />} />
          </Routes>
        </main>

        <FooterContainer />
      </div>
    </Router>
  );
}

function FooterContainer() {
  const location = useLocation();
  const hideFooterRoutes = ['/courses'];
  const isCourseDetail = location.pathname.startsWith('/courses/');
  const shouldHide = hideFooterRoutes.includes(location.pathname) || isCourseDetail;

  if (shouldHide) return null;

  return (
    <footer className="bg-brand-secondary border-t border-brand-secondary/50 py-20 px-6 mt-auto">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-16 mb-16">
          {/* Brand Info */}
          <div className="lg:col-span-1">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-brand-primary rounded-xl flex items-center justify-center shadow-lg shadow-brand-primary/20">
                <Rocket className="w-6 h-6 text-white" />
              </div>
              <span className="text-2xl font-black tracking-tight text-brand-light">Skilltour <span className="text-brand-primary">Academy</span></span>
            </div>
            <p className="text-brand-support text-sm font-medium leading-relaxed mb-8">
              Líderes en formación técnica superior. Nuestra misión es potenciar tu carrera con estándares de excelencia técnica y profesional de nivel internacional.
            </p>
            <div className="flex gap-4">
              <div className="w-10 h-10 rounded-full bg-brand-bg border border-brand-secondary flex items-center justify-center text-brand-support hover:text-brand-primary transition-all cursor-pointer">
                <span className="font-bold text-xs">FB</span>
              </div>
              <div className="w-10 h-10 rounded-full bg-brand-bg border border-brand-secondary flex items-center justify-center text-brand-support hover:text-brand-primary transition-all cursor-pointer">
                <span className="font-bold text-xs">IG</span>
              </div>
              <div className="w-10 h-10 rounded-full bg-brand-bg border border-brand-secondary flex items-center justify-center text-brand-support hover:text-brand-primary transition-all cursor-pointer">
                <span className="font-bold text-xs">LN</span>
              </div>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-brand-light font-black uppercase tracking-widest text-[10px] mb-8 border-l-2 border-brand-primary pl-4">Navegación</h4>
            <div className="flex flex-col gap-4 text-sm font-bold text-brand-support">
              <Link to="/" className="hover:text-brand-primary transition-colors">Inicio</Link>
              <Link to="/courses" className="hover:text-brand-primary transition-colors">Cursos</Link>
              <Link to="/about" className="hover:text-brand-primary transition-colors">Nosotros</Link>
              <Link to="/contact" className="hover:text-brand-primary transition-colors">Soporte</Link>
            </div>
          </div>

          {/* Location Section */}
          <div className="lg:col-span-1">
            <h4 className="text-brand-light font-black uppercase tracking-widest text-[9px] mb-6 border-l-2 border-brand-primary pl-4">Ubicación</h4>
            <div className="bg-brand-bg/30 rounded-[24px] overflow-hidden border border-brand-secondary/50 group">
              <div className="relative aspect-video grayscale hover:grayscale-0 transition-all duration-500">
                <iframe
                  src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3976.8521360058694!2d-74.072092!3d4.598121!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x8e3f990928a3f81f%3A0x6730419ea771bf1c!2sPlaza%20de%20Bol%C3%ADvar!5e0!3m2!1sen!2sco!4v1714900000000!5m2!1sen!2sco"
                  width="100%"
                  height="100%"
                  style={{ border: 0 }}
                  allowFullScreen
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  title="Skilltour Map"
                  className="opacity-40 group-hover:opacity-100 transition-opacity"
                />
              </div>
              <div className="p-4">
                <p className="text-[10px] font-bold text-brand-light mb-1 uppercase tracking-tight">Skilltour HQ</p>
                <p className="text-brand-support text-[9px] font-medium leading-tight">
                  Ubicación oficial (ver mapa para detalles).
                </p>
                <a 
                  href="https://share.google/b1aFvF5oqavqQRPzW" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="inline-block mt-2 text-brand-primary text-[9px] font-black uppercase tracking-widest hover:underline"
                >
                  Ver mapa completo →
                </a>
              </div>
            </div>
          </div>
        </div>

      </div>
    </footer>
  );
}

function Navbar({ user, profile }: { user: any, profile: UserProfile | null }) {
  const [isOpen, setIsOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = async () => {
    await auth.signOut();
    navigate('/auth');
  };

  const navLinks = [
    { name: 'Inicio', path: '/', icon: HomeIcon },
    { name: 'Cursos', path: '/courses', icon: BookOpen },
    { name: 'Mis Cursos', path: '/my-courses', icon: GraduationCap, protected: true },
    { name: 'Sobre Nosotros', path: '/about', icon: Users },
    { name: 'Contacto', path: '/contact', icon: Mail },
    { name: 'Progreso', path: '/progress', icon: LayoutDashboard, protected: true },
    { name: 'Panel Admin', path: '/admin', icon: Settings, adminOnly: true },
  ];

  return (
    <nav className="sticky top-0 z-[100] bg-brand-bg/80 backdrop-blur-xl border-b border-brand-secondary">
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex items-center justify-between h-20">
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 bg-brand-primary rounded-xl flex items-center justify-center shadow-lg shadow-brand-primary/20 transition-transform hover:scale-110">
              <Rocket className="w-6 h-6 text-white" />
            </div>
            <span className="text-xl font-black bg-gradient-to-r from-brand-light to-brand-support bg-clip-text text-transparent tracking-tighter">
              Skilltour
            </span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden lg:flex items-center gap-1">
            {navLinks.filter(l => !l.adminOnly || profile?.role === 'admin')
                     .filter(l => !l.protected || user)
                     .map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={cn(
                  "px-4 py-2 rounded-xl text-sm font-bold transition-all flex items-center gap-2",
                  location.pathname === link.path 
                    ? "text-brand-primary bg-brand-primary/5" 
                    : "text-brand-support hover:text-brand-light hover:bg-brand-secondary/50"
                )}
              >
                <link.icon className="w-4 h-4" />
                {link.name}
              </Link>
            ))}
          </div>

          <div className="flex items-center gap-4">
            {user ? (
              <div className="flex items-center gap-4">
                <Link to="/profile" className="flex items-center gap-3 p-1.5 pr-4 rounded-2xl bg-brand-secondary border border-brand-secondary hover:border-brand-primary/30 transition-all">
                  <img src={profile?.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.email}`} className="w-8 h-8 rounded-xl bg-brand-bg" alt="Avatar" />
                  <span className="text-xs font-bold text-brand-light hidden sm:block">{profile?.displayName}</span>
                </Link>
                <button onClick={handleLogout} className="p-3 text-brand-support hover:text-brand-primary transition-colors">
                  <LogOut className="w-5 h-5" />
                </button>
              </div>
            ) : (
              <Link 
                to="/auth" 
                className="px-6 py-2.5 bg-brand-primary text-white text-sm font-bold rounded-xl hover:bg-brand-primary/90 shadow-lg shadow-brand-primary/20 transition-all hover:-translate-y-0.5"
              >
                Ingresar
              </Link>
            )}
            
            <button 
              className="lg:hidden p-3 text-brand-support bg-brand-secondary rounded-xl"
              onClick={() => setIsOpen(!isOpen)}
            >
              <Menu className="w-6 h-6" />
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="lg:hidden bg-brand-bg border-b border-brand-secondary"
          >
            <div className="px-6 py-8 space-y-2">
              {navLinks.filter(l => !l.adminOnly || profile?.role === 'admin')
                       .filter(l => !l.protected || user)
                       .map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  onClick={() => setIsOpen(false)}
                  className={cn(
                    "flex items-center gap-4 p-4 rounded-2xl text-base font-bold transition-all",
                    location.pathname === link.path 
                      ? "text-brand-primary bg-brand-primary/5" 
                      : "text-brand-support hover:text-brand-light"
                  )}
                >
                  <link.icon className="w-5 h-5" />
                  {link.name}
                </Link>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
