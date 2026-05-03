import { Routes, Route, Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import { useSocket } from './context/SocketContext';
import Home from './pages/Home';
import Profile from './pages/Profile';
import Navigation from './pages/Navigation';
import Chatbot from './components/Chatbot';

const NavBar = () => {
    const { user } = useAuth();
    const location = useLocation();

    if (!user) return null;

    return (
        <nav className="nav-bar">
            <div className="nav-brand">Emer_care</div>
            <div className="nav-links">
                <Link to="/" className={location.pathname === '/' ? 'active' : ''}>Home</Link>
                <Link to="/profile" className={location.pathname === '/profile' ? 'active' : ''}>Medical Hub</Link>
            </div>
        </nav>
    );
}

function App() {
  const { loading } = useAuth();
  const { activeAlert, dismissAlert } = useSocket();
  const location = useLocation();
  const navigate = useNavigate();

  const handleAccept = () => {
    navigate('/navigation');
  };

  if (loading) return <div className="container"><p>Initializing Network Node...</p></div>;

  return (
    <>
      <div className="container">
        <NavBar />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/navigation" element={<Navigation />} />
        </Routes>
      </div>

      <Chatbot />

      {activeAlert && location.pathname !== '/navigation' && (
        <div className="emergency-alert-card animate-slide-up">
          <div className="emergency-header">
            ⚠️ NEARBY DISTRESS SIGNAL
          </div>
          <p><strong>{activeAlert.issuerName}</strong> is actively in distress nearby!</p>
          {activeAlert.issuerPhone && <p>Registered Contact: {activeAlert.issuerPhone}</p>}
          
          <div style={{ marginTop: '12px', background: 'rgba(0,0,0,0.5)', padding: '12px', borderRadius: '8px', borderLeft: '4px solid var(--accent-orange)' }}>
            <p style={{ margin: 0, fontSize: '0.90rem', color: '#f59e0b', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '1px' }}>Attached Medical Passport:</p>
            {activeAlert.medicalInfo?.allergies?.length > 0 && <p className="mb-0 text-white" style={{ marginTop: '8px' }}><strong>🚫 Allergies:</strong> {activeAlert.medicalInfo.allergies.join(', ')}</p>}
            {activeAlert.medicalInfo?.medications?.length > 0 && <p className="mb-0 text-white" style={{ marginTop: '8px' }}><strong>💊 Medications:</strong> {activeAlert.medicalInfo.medications.join(', ')}</p>}
            {activeAlert.medicalInfo?.conditions?.length > 0 && <p className="mb-0 text-white" style={{ marginTop: '8px' }}><strong>❤️ Conditions:</strong> {activeAlert.medicalInfo.conditions.join(', ')}</p>}
          </div>
          
          <div style={{ display: 'flex', gap: '10px', marginTop: '16px' }}>
            <button 
               onClick={handleAccept}
               className="btn btn-primary" 
               style={{ flex: 1, background: 'var(--success-green, #10b981)', border: 'none', color: 'white' }}
            >
               Accept
            </button>
            <button 
               onClick={dismissAlert}
               className="btn" 
               style={{ flex: 1, background: 'var(--sos-red)', border: 'none', color: 'white' }}
            >
               Dismiss
            </button>
          </div>
        </div>
      )}
    </>
  )
}

export default App
