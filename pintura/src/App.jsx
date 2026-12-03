import { securityMessages } from './constants/securityMessages';
import GuidedTutorials from './components/tutorials/GuidedTutorials';
import CustomIcon from './components/common/CustomIcon';
import { useState, useEffect, useCallback } from "react"
import Card from "./components/Card"
import LoginForm from "./components/LoginForm"
import RegisterForm from "./components/RegisterForm"
import ForgotPasswordForm from "./components/ForgotPasswordForm"
import ResetPassword from "./components/ResetPassword"
import VerifyEmail from "./components/VerifyEmail"

// Layout y Vistas
import DashboardHeader from "./components/layout/DashboardHeader"
import BottomNav from "./components/layout/BottomNav"
import SettingsModal from "./components/layout/SettingsModal"
import HomeView from "./components/dashboard/HomeView"
import MapView from "./components/map/MapView"
import CalendarView from "./components/calendar/CalendarView"
import ProfileView from './components/layout/ProfileView';
import AchievementsView from './components/layout/AchievementsView';
import AddMascotaModal from './components/layout/AddMascotaModal';
import PetManagementModal from './components/layout/PetManagementModal';

// Iconos para la navegación
import { 
  TrophyIcon, 
  MapIcon, 
  HomeIcon, 
  CalendarIcon,
  UsersIcon,
  StarIcon
} from "./components/common/Icons"
import { useSettings } from "./context/SettingsContext"

export default function App() {
  const { t, language } = useSettings();
  const [tutorialRevision, setTutorialRevision] = useState(0);
  const [securityNotice, setSecurityNotice] = useState(null);
  useEffect(() => {
    if (!securityNotice) return;
    const timer = window.setTimeout(() => setSecurityNotice(null), 5000);
    return () => window.clearTimeout(timer);
  }, [securityNotice]);
  const [page, setPage] = useState("login")
  const [user, setUser] = useState(null)
  const [token, setToken] = useState(null)

  const [currentView, setCurrentView] = useState("home")
  const [activePetId, setActivePetId] = useState(null)
  const [isConfigModalOpen, setIsConfigModalOpen] = useState(false)
  const [isAddMascotaOpen, setIsAddMascotaOpen] = useState(false);
  const [isEditPetOpen, setIsEditPetOpen] = useState(false);
  const [petToEdit, setPetToEdit] = useState(null);
  
  const [toast, setToast] = useState({ show: false, message: "", isWarning: false });
  const [pets, setPets] = useState([]);
  const [reminders, setReminders] = useState([]);
  const [loadingPets, setLoadingPets] = useState(false);

  const showToast = (message, isWarning = false) => {
    setToast({ show: true, message, isWarning });
    setTimeout(() => setToast({ show: false, message: "", isWarning: false }), 5000);
  };

  const fetchReminders = useCallback(async (authToken, toastType = null) => {
    if (!authToken) return;
    try {
      const res = await fetch("/api/recordatorios", {
        headers: { "Authorization": `Bearer ${authToken}` }
      });
      const data = await res.json();
      if (res.ok) {
        setReminders(data);
        if (toastType === 'registered') showToast(t('toast_rem_registered'));
        if (toastType === 'updated') showToast(t('toast_rem_updated'));
        return true;
      }
      return false;
    } catch (error) {
      console.error("Error fetching reminders:", error);
      return false;
    }
  }, [t]);

  const fetchPets = useCallback(async (authToken, actionType = null, showGeneralToast = true, preferredPetId = null) => {
    if (!authToken) return;
    setLoadingPets(true);
    try {
      const res = await fetch("/api/mascotas", {
        headers: { "Authorization": `Bearer ${authToken}` }
      });
      const data = await res.json();
      if (res.ok) {
        const emojiMap = { 'Perro': '🐶', 'Gato': '🐱', 'Conejo': '🐰', 'Tortuga': '🐢', 'Ave': '🦜', 'Hamster': '🐹', 'Pez': '🐟' };
        const mapped = data.map(p => ({
          ...p,
          realAvatar: emojiMap[p.tipo] || '🐾',
          virtualAvatar: '🐾'
        }));
        // Al actualizar tras una importación, se conservan la nueva mascota y la sesión autenticada.
        if (preferredPetId && (localStorage.getItem('token') !== authToken || !mapped.some(p => p.id === preferredPetId))) return null;
        setPets(mapped);
        
        if (preferredPetId) {
           setActivePetId(preferredPetId);
        } else if (mapped.length > 0 && (!activePetId || actionType === 'registered')) {
           setActivePetId(mapped[0].id);
        }
        
        // Solo mostrar toast general si no se indica lo contrario
        if (showGeneralToast) {
          if (actionType === 'registered') showToast(t('toast_pet_registered'));
          if (actionType === 'updated') showToast(t('toast_pet_updated'));
        }
        return mapped;

      }
    } catch (error) {
      console.error("Error al obtener mascotas:", error);
    } finally {
      setLoadingPets(false);
    }
  }, [activePetId, t]);

  useEffect(() => {
    const savedUser = localStorage.getItem("user")
    const savedToken = localStorage.getItem("token")
    if (savedUser && savedToken) {
      setUser(JSON.parse(savedUser))
      setToken(savedToken)
      setPage("dashboard")
      fetchPets(savedToken);
      fetchReminders(savedToken);
    }
  }, [fetchPets, fetchReminders])
  
  useEffect(() => {
    const path = window.location.pathname;
    if (path.startsWith("/reset-password/")) {
      const token = path.split("/")[2];
      setPage({
        type: "reset",
        token
      });
    } else if (path.startsWith("/verify-email/")) {
      const token = path.split("/")[2];
      setPage({
        type: "verify",
        token
      });
    }
  }, []);
  const handleLoginSuccess = (userData) => {
    setSecurityNotice(null);
    const savedToken = localStorage.getItem("token");
    setUser(userData); setToken(savedToken); setPage("dashboard");
    setIsConfigModalOpen(false); setCurrentView("home");
    fetchPets(savedToken); fetchReminders(savedToken);
  }

  const handleLogout = useCallback((securityCode = null) => {
    setSecurityNotice(['PASSWORD_CHANGED', 'SESSIONS_REVOKED', 'SESSION_REQUIRED'].includes(securityCode) ? securityCode : null);
    localStorage.removeItem("token"); localStorage.removeItem("user");
    setUser(null); setToken(null); setPets([]); setReminders([]);
    setIsConfigModalOpen(false); setIsAddMascotaOpen(false);
    setPage("login"); setCurrentView("home"); setActivePetId(null);
  }, []);

  useEffect(() => {
    if (page !== 'dashboard' || !token) return;
    const controller = new AbortController();
    let checking = false;
    const checkSession = async () => {
      if (checking || document.visibilityState !== 'visible') return;
      checking = true;
      try {
        const response = await fetch('/api/users/me/security', {
          signal: controller.signal, cache: 'no-store', headers: { Authorization: `Bearer ${token}` },
        });
        if (!controller.signal.aborted && response.status === 401 && localStorage.getItem('token') === token) handleLogout('SESSION_REQUIRED');
      } catch { /* Una interrupción de red no equivale a una sesión revocada. */ }
      finally { checking = false; }
    };
    checkSession();
    const timer = window.setInterval(checkSession, 60000);
    window.addEventListener('focus', checkSession);
    document.addEventListener('visibilitychange', checkSession);
    return () => {
      controller.abort(); window.clearInterval(timer);
      window.removeEventListener('focus', checkSession);
      document.removeEventListener('visibilitychange', checkSession);
    };
  }, [page, token, handleLogout]);

  const handleEditPetGlobal = (pet) => {
    setPetToEdit(pet);
    setIsEditPetOpen(true);
  };

  const handlePetImported = async (pet) => {
    if (!token || localStorage.getItem('token') !== token) return { refreshWarning: true };
    // El resultado confirmado por el servidor actualiza el estado de mascotas que utiliza toda la aplicación.
    // Se conserva este registro básico aunque falle el GET posterior; el POST nunca se repite.
    setPets(previous => [{ ...pet, realAvatar: '🐾', virtualAvatar: '🐾' }, ...previous.filter(p => p.id !== pet.id)]);
    setActivePetId(pet.id);
    const refreshed = await fetchPets(token, null, false, pet.id);
    if (localStorage.getItem('token') !== token) return { refreshWarning: true };
    const remindersRefreshed = await fetchReminders(token);
    return { refreshWarning: !refreshed || !remindersRefreshed };
  };

  const handleNavigate = (viewId) => {
    if ((viewId === 'map' || viewId === 'calendar') && pets.length === 0) {
      showToast(t('toast_no_pets_access'), true);
      return;
    }
    setCurrentView(viewId);
  }

  const activePet = pets.find(p => p.id === activePetId) || pets[0] || null;

  const navItems = [
    { id: 'logros', label: t('nav_logros'), icon: <TrophyIcon /> },
    { id: 'map', label: t('nav_map'), icon: <MapIcon /> },
    { id: 'home', label: t('nav_home'), icon: <HomeIcon /> },
    { id: 'calendar', label: t('nav_calendar'), icon: <CalendarIcon /> },
    { id: 'profile', label: t('nav_profile'), icon: <UsersIcon /> },
  ];

  return (
    <main className="h-screen w-full flex items-center justify-center selection:bg-[var(--brand-primary)]/20 overflow-hidden" style={{ background: 'var(--brand-bg-gradient)' }}>
      {page === "dashboard" ? (
        <div className="h-full w-full bg-transparent font-sans flex flex-col overflow-hidden relative selection:bg-[var(--brand-accent)]/30 no-scrollbar">
          
          <GuidedTutorials key={`${user?.id}:${tutorialRevision}`} userId={user?.id} view={currentView} hasPets={pets.length > 0} loading={loadingPets} />
          <DashboardHeader 
            onConfigClick={() => setIsConfigModalOpen(true)}
            onAddMascotaClick={() => setIsAddMascotaOpen(true)}
            onEditPetClick={handleEditPetGlobal}
            activePet={activePet}
            pets={pets}
            setActivePetId={setActivePetId}
            user={user}
          />

          <main data-tour-view={currentView} className="flex-1 w-full overflow-hidden relative flex flex-col">
            {currentView === 'home' && (
              <HomeView activePet={activePet} reminders={reminders} onPetUpdated={(showToast) => fetchPets(token, 'updated', showToast)} />
            )}
            
            {currentView === 'map' && <MapView activePet={activePet} onPetUpdated={(showToast) => fetchPets(token, 'updated', showToast)} />}
            {currentView === 'calendar' && <CalendarView activePet={activePet} pets={pets} onRefreshRemindersGlobal={(type) => fetchReminders(token, type)} onPetUpdated={(showToast) => fetchPets(token, 'updated', showToast)} />}
            {currentView === 'profile' && <ProfileView onLogout={handleLogout} onEditPet={handleEditPetGlobal} pets={pets} onUserUpdate={setUser} />}
            {currentView === 'logros' && <AchievementsView user={user} pets={pets} reminders={reminders} />}
          </main>

          <div className="shrink-0 w-full">
            {!isAddMascotaOpen && <BottomNav navItems={navItems} currentView={currentView} onNavigate={handleNavigate} />}
          </div>

          <SettingsModal isOpen={isConfigModalOpen} onClose={() => setIsConfigModalOpen(false)} onLogout={handleLogout}
            pets={pets} activePetId={activePet?.id} onPetImported={handlePetImported} onReplayTutorials={async () => {
              const response = await fetch('/api/tutorials', { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } });
              if (!response.ok) throw new Error('tutorials');
              setTutorialRevision(n => n + 1);
            }} />
          
          <AddMascotaModal 
            isOpen={isAddMascotaOpen} 
            onClose={() => setIsAddMascotaOpen(false)} 
            onRefreshPets={(success) => fetchPets(token, success ? 'registered' : null)} 
            activePetId={activePet?.id} 
          />

          {isEditPetOpen && (
            <PetManagementModal 
              isOpen={isEditPetOpen}
              onClose={() => setIsEditPetOpen(false)}
              pet={petToEdit}
              onRefreshPets={(success) => fetchPets(token, success ? 'updated' : null)}
            />
          )}

          {toast.show && (
            <div className="fixed top-24 left-0 right-0 flex justify-center z-[10000] pointer-events-none px-4">
              <div className={`pointer-events-auto ${toast.isWarning ? 'bg-[var(--brand-danger)] border-[var(--brand-danger-muted)]/20 animate-shake-toast' : 'bg-[var(--brand-primary)] border-[var(--brand-border-strong)] animate-in slide-in-from-top-10 fade-in duration-500'} text-[var(--brand-button-text)] px-8 py-4 rounded-[2rem] shadow-2xl font-black text-sm border-4 flex items-center gap-3 text-center whitespace-nowrap`}>
                {toast.isWarning ? <CustomIcon name="ICON-033" /> : <StarIcon filled />} {toast.message}
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="w-full h-full flex items-center justify-center p-4">
            <div className="w-full max-w-5xl h-full flex items-center justify-center animate-in fade-in zoom-in-95 duration-1000">
                <div className="grid grid-cols-1 lg:grid-cols-2 items-center justify-items-center w-full gap-8 lg:gap-12 xl:gap-14">
                    <div className="w-full flex justify-center lg:justify-end">
                        <Card className="w-full max-w-[450px] shadow-2xl backdrop-blur-xl border border-[var(--brand-border-strong)]">
                            <div className="p-1">
                                {["login", "register"].includes(page) && <GuidedTutorials guestPage={page} loading={false} />}
                                {page === "login" && securityNotice && <p role="status" className="mb-4 p-3 rounded-2xl bg-[var(--brand-primary)]/10 text-[var(--brand-primary)] text-sm font-bold">{securityMessages(language)[securityNotice]}</p>}
                                {page === "login" && <LoginForm onRegisterClick={() => setPage("register")} onForgotClick={() => setPage("forgot")} onLoginSuccess={handleLoginSuccess} />}
                                {page === "register" && <RegisterForm onLoginClick={() => setPage("login")} />}
                                {page === "forgot" && <ForgotPasswordForm onLoginClick={() => setPage("login")} />}
                                {typeof page === "object" && page.type === "reset" && (<ResetPassword token={page.token} />)}
                                {typeof page === "object" && page.type === "verify" && (
                                  <VerifyEmail
                                    token={page.token}
                                    onGoToLogin={() => {
                                      window.history.pushState({}, '', '/');
                                      setPage("login");
                                    }}
                                  />
                                )}
                            </div>
                        </Card>
                    </div>

                    <div className="hidden lg:flex flex-col items-start justify-center text-white space-y-6 lg:space-y-8">
                        <div className="space-y-4 max-w-sm">
                            <h1 className="text-5xl xl:text-6xl font-black leading-[1.1] drop-shadow-2xl tracking-tighter text-left">
                                {page === "login" ? t('landing_login_title') : t('landing_register_title')} <br />
                                <span className="relative inline-block text-white italic">
                                    +Cuidado
                                    <span className="absolute -bottom-1.5 left-0 w-full h-2 bg-white/30 rounded-full"></span>
                                </span>
                            </h1>
                            <p className="text-lg xl:text-xl text-white font-semibold leading-relaxed drop-shadow-md text-left">
                                {t('landing_subtitle')}
                            </p>
                        </div>
                        <div className="relative group w-full max-w-sm aspect-video xl:aspect-[16/10] rounded-[2rem] overflow-hidden border-[6px] border-white/10 shadow-2xl backdrop-blur-md transition-all duration-700 hover:scale-[1.02] hover:border-white/20">
                            <img
                                src={page === "login"
                                    ? "https://uvn-brightspot.s3.amazonaws.com/assets/vixes/p/perro_-_gato.jpg"
                                    : "https://lealcan.com/wp-content/uploads/elementor/thumbs/convivencia-entre-perros-y-ninos-r0dfgcz4nahb1b2zq7rii6xlijhlckth8cbcqj2h84.jpg"}
                                alt="Mascotas"
                                className="w-full h-full object-cover opacity-95 transition-all duration-1000 group-hover:scale-105"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent"></div>   
                        </div>
                    </div>
                </div>
            </div>
        </div>
      )}
    </main>
  )
}
