import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';

export default function Home() {
    const { user, triggerSOS } = useAuth();
    const [status, setStatus] = useState('Standby');

    useEffect(() => {
        // We removed GPS syncing since HTTP blocks it.
        // Try requesting UI Notification if HTTP permits it.
        if ("Notification" in window && Notification.permission === "default") {
            Notification.requestPermission().catch(()=>console.log('HTTP blocked permissions'));
        }
    }, []);

    const handleSOS = async () => {
        setStatus('Triggering...');
        try {
            await triggerSOS();
            setStatus('Standby');
        } catch (error) {
            console.error(error);
            alert('Failed to trigger SOS.');
            setStatus('Standby');
        }
    };

    return (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', flex: 1 }}>
            
            <div style={{ textAlign: 'center', marginBottom: '40px' }}>
                <h2 style={{ fontSize: '2rem', marginBottom: '8px' }}>Emergency Protocol</h2>
                <p style={{ color: 'var(--text-secondary)' }}>Clicking this alerts absolutely everyone connected to your Wi-Fi</p>
            </div>

            <button 
                className="btn-sos"
                onClick={handleSOS}
                disabled={status === 'Triggering...'}
            >
                {status === 'Triggering...' ? '...' : 'SOS'}
            </button>

            <div style={{ marginTop: '60px', opacity: 0.6, display: 'flex', gap: '20px', fontSize: '0.9rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: 'var(--accent-green)' }}></div>
                    Local Wi-Fi Network Connected
                </div>
            </div>
            
        </div>
    );
}
