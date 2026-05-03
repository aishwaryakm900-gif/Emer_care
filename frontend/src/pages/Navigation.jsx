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

    if (!user || (!user.location && isLoaded)) {
        return <div className="glass-panel" style={{ padding: '32px' }}>Awaiting valid GPS coordinates...</div>;
    }

    if (!isLoaded) return <div className="glass-panel" style={{ padding: '32px' }}>Loading Rescue Maps Engine...</div>;

    return (
        <div className="glass-panel animate-slide-up" style={{ padding: '24px', position: 'relative' }}>
            <h2 style={{ marginBottom: '8px', color: 'var(--sos-red)' }}>ACTIVE NAVIGATION PROTOCOL</h2>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '16px' }}>
                Rescuing: {activeAlert?.issuerName}
                {distance && `<span style="margin-left: 10px; color: white">(${distance} - ${duration} away)</span>`}
            </p>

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

            <button
                className="btn btn-primary"
                onClick={handleClear}
                style={{ marginTop: '20px', backgroundColor: 'var(--bg-secondary)', border: '1px solid rgba(255,255,255,0.1)' }}
            >
                Abort Navigation
            </button>
        </div>
    );
}
