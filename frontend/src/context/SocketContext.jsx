import { createContext, useContext, useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from './AuthContext';
import { useNavigate } from 'react-router-dom';

const SocketContext = createContext();

export const useSocket = () => useContext(SocketContext);

export const SocketProvider = ({ children }) => {
    const { user } = useAuth();
    const [socket, setSocket] = useState(null);
    const [activeAlert, setActiveAlert] = useState(null);
    const navigate = useNavigate();

    useEffect(() => {
        if (!user) return; 

        // Connect to Socket.io backend via Vite reverse proxy
        const newSocket = io();
        
        newSocket.on('connect', () => {
            console.log('Connected to SOS Real-time Network');
        });

        newSocket.on('sos-alert', (alertData) => {
            // Drop it if we are the one who sent it
            if (alertData.issuerId === user.id || alertData.issuerId === localStorage.getItem('deviceId')) {
                return;
            }

            console.warn('RECEIVED EMERGENCY ALERT', alertData);
            setActiveAlert(alertData);
            
            // Trigger Deep OS Native Notification displaying the exact issuer details and context
            if ("Notification" in window && Notification.permission === "granted") {
                try {
                    new Notification("🆘 DISTRESS SIGNAL RECEIVED", {
                        body: `Target: ${alertData.issuerName} (${alertData.issuerPhone || 'No Contact'})\nMedical Passport:\nAllergies: ${alertData.medicalInfo?.allergies?.join(',') || 'None'}\nMeds: ${alertData.medicalInfo?.medications?.join(',') || 'None'}\nConds: ${alertData.medicalInfo?.conditions?.join(',') || 'None'}`,
                        requireInteraction: true
                    });
                } catch (e) {
                    console.log('Native notification not supported in this context', e);
                }
            }

            try {
                const audio = new Audio('/alarm.mp3'); 
                audio.play().catch(e => console.log('Audio autoplay blocked', e));
            } catch(e) {}
        });

        newSocket.on('sos-resolved', ({ alertId }) => {
            if (activeAlert && activeAlert.alertId === alertId) {
                setActiveAlert(null);
                navigate('/');
            }
        });

        setSocket(newSocket);

        return () => {
            newSocket.disconnect();
        };
    }, [user, navigate, activeAlert]);

    const dismissAlert = () => {
        setActiveAlert(null);
        navigate('/');
    }

    return (
        <SocketContext.Provider value={{ socket, activeAlert, dismissAlert }}>
            {children}
        </SocketContext.Provider>
    );
};
