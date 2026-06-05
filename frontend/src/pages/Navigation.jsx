import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { GoogleMap, useJsApiLoader, DirectionsRenderer } from '@react-google-maps/api';
import { useNavigate } from 'react-router-dom';

const containerStyle = {
    width: '100%',
    height: '600px',
    borderRadius: '16px'
};

export default function Navigation() {
    const { user } = useAuth();
    const { activeAlert, dismissAlert } = useSocket();
    const navigate = useNavigate();

    const [directionsResponse, setDirectionsResponse] = useState(null);
    const [distance, setDistance] = useState('');
    const [duration, setDuration] = useState('');
    const [targetAddress, setTargetAddress] = useState('');

    const { isLoaded } = useJsApiLoader({
        id: 'google-map-script',
        googleMapsApiKey: import.meta.env.VITE_GOOGLE_MAPS_API_KEY
    });

    useEffect(() => {
        if (!activeAlert) {
            navigate('/'); // if alert is dismissed, return home
        }
    }, [activeAlert, navigate]);

    const calculateRoute = useCallback(async () => {
        if (!user?.location || !activeAlert?.location) return;

        // Google Maps JS API requires [lat, lng] format usually, 
        // but our location is GeoJSON so it's [longitude, latitude]!
        // We must unpack it carefully.
        const origin = { lat: user.location[1], lng: user.location[0] };
        const destination = { lat: activeAlert.location[1], lng: activeAlert.location[0] };

        // eslint-disable-next-line no-undef
        const directionsService = new google.maps.DirectionsService();

        try {
            const results = await directionsService.route({
                origin: origin,
                destination: destination,
                // eslint-disable-next-line no-undef
                travelMode: google.maps.TravelMode.DRIVING,
            });

            setDirectionsResponse(results);
            setDistance(results.routes[0].legs[0].distance.text);
            setDuration(results.routes[0].legs[0].duration.text);
            setTargetAddress(results.routes[0].legs[0].end_address);
        } catch (error) {
            console.error("Failed to load map routing", error);
        }
    }, [user, activeAlert]);

    useEffect(() => {
        if (isLoaded) {
            calculateRoute();
        }
    }, [isLoaded, calculateRoute]);

    const handleClear = () => {
        dismissAlert();
        navigate('/');
    };

    return (
        <div className="glass-panel animate-slide-up" style={{ padding: '24px', position: 'relative' }}>
            <h2 style={{ marginBottom: '16px', color: 'var(--sos-red)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span>ACTIVE EMERGENCY</span>
                {distance && <span style={{ fontSize: '0.9rem', color: 'white', fontWeight: 'normal' }}>{distance} - {duration}</span>}
            </h2>
            
            <div style={{ marginBottom: '20px', background: 'rgba(0,0,0,0.5)', padding: '20px', borderRadius: '12px', borderTop: '4px solid var(--accent-orange)' }}>
                <h3 style={{ margin: '0 0 16px 0', fontSize: '1.2rem', color: '#f59e0b', textTransform: 'uppercase', letterSpacing: '1px' }}>Patient Emergency Card</h3>
                
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', color: 'white', marginBottom: '16px' }}>
                    <p style={{ margin: 0 }}><strong>Name:</strong><br/>{activeAlert?.issuerName}</p>
                    <p style={{ margin: 0 }}><strong>Age:</strong><br/>{activeAlert?.medicalInfo?.age || 'N/A'}</p>
                    <p style={{ margin: 0 }}><strong>Blood Grp:</strong><br/>{activeAlert?.medicalInfo?.bloodGroup || 'N/A'}</p>
                    <p style={{ margin: 0 }}><strong>Phone:</strong><br/>{activeAlert?.issuerPhone || 'N/A'}</p>
                </div>
                <p style={{ margin: '0 0 16px 0', color: 'white' }}><strong>Emergency Contact:</strong><br/>{activeAlert?.medicalInfo?.emergencyContact || 'N/A'}</p>
                
                {(activeAlert?.medicalInfo?.allergies?.length > 0 || activeAlert?.medicalInfo?.medications?.length > 0 || activeAlert?.medicalInfo?.conditions?.length > 0) && (
                    <div style={{ marginTop: '16px', borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: '16px' }}>
                        {activeAlert?.medicalInfo?.allergies?.length > 0 && <p style={{ margin: '0 0 8px 0', color: 'white' }}><strong>🚫 Allergies:</strong><br/>{activeAlert.medicalInfo.allergies.join(', ')}</p>}
                        {activeAlert?.medicalInfo?.medications?.length > 0 && <p style={{ margin: '0 0 8px 0', color: 'white' }}><strong>💊 Medications:</strong><br/>{activeAlert.medicalInfo.medications.join(', ')}</p>}
                        {activeAlert?.medicalInfo?.conditions?.length > 0 && <p style={{ margin: '0 0 8px 0', color: 'white' }}><strong>❤️ Conditions:</strong><br/>{activeAlert.medicalInfo.conditions.join(', ')}</p>}
                    </div>
                )}
            </div>

            {targetAddress && (
                <p style={{ color: 'var(--text-secondary)', marginBottom: '16px' }}>
                    <strong style={{ color: 'white' }}>Target Location:</strong> {targetAddress}
                </p>
            )}

            {isLoaded && user?.location && activeAlert?.location && (
                <GoogleMap
                    mapContainerStyle={containerStyle}
                    center={{ lat: user.location[1], lng: user.location[0] }}
                    zoom={14}
                    options={{
                        disableDefaultUI: true,
                        zoomControl: true,
                        styles: [
                            { elementType: "geometry", stylers: [{ color: "#242f3e" }] },
                            { elementType: "labels.text.stroke", stylers: [{ color: "#242f3e" }] },
                            { elementType: "labels.text.fill", stylers: [{ color: "#746855" }] },
                            { featureType: "road", elementType: "geometry", stylers: [{ color: "#38414e" }] }
                        ] // Dark theme
                    }}
                >
                    {directionsResponse && (
                        <DirectionsRenderer
                            options={{
                                directions: directionsResponse,
                                polylineOptions: { strokeColor: "var(--sos-red)", strokeWeight: 5 }
                            }}
                        />
                    )}
                </GoogleMap>
            )}

            <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
                <a 
                    href="tel:112" 
                    className="btn btn-primary" 
                    style={{ flex: 1, backgroundColor: 'var(--sos-red)', border: 'none', textDecoration: 'none', textAlign: 'center', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                >
                    🚑 Call Ambulance
                </a>
                <button
                    className="btn btn-primary"
                    onClick={handleClear}
                    style={{ flex: 1, backgroundColor: 'var(--bg-secondary)', border: '1px solid rgba(255,255,255,0.1)' }}
                >
                    Abort Rescue
                </button>
            </div>
        </div>
    );
}
