import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';

export default function Profile() {
    const { user, updateProfile } = useAuth();
    const [formData, setFormData] = useState({ 
        name: '',
        age: '',
        bloodGroup: '',
        emergencyContact: '',
        allergies: '', 
        medications: '', 
        conditions: '', 
        phone: '' 
    });
    const [status, setStatus] = useState('');

    useEffect(() => {
        if (user) {
            setFormData({
                name: user.name !== 'Anonymous Node' ? user.name : '',
                age: user.medicalInfo?.age || '',
                bloodGroup: user.medicalInfo?.bloodGroup || '',
                emergencyContact: user.medicalInfo?.emergencyContact || '',
                allergies: user.medicalInfo?.allergies?.join(', ') || '',
                medications: user.medicalInfo?.medications?.join(', ') || '',
                conditions: user.medicalInfo?.conditions?.join(', ') || '',
                phone: user.phone || ''
            });
        }
    }, [user]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setStatus('Saving...');
        try {
            const arrFormat = (str) => str.split(',').map(s => s.trim()).filter(s => s !== '');
            const payload = {
                name: formData.name,
                phone: formData.phone,
                medicalInfo: {
                    age: formData.age,
                    bloodGroup: formData.bloodGroup,
                    emergencyContact: formData.emergencyContact,
                    allergies: arrFormat(formData.allergies),
                    medications: arrFormat(formData.medications),
                    conditions: arrFormat(formData.conditions)
                }
            };
            
            await updateProfile(payload);
            setStatus('Profile synchronized securely');
            setTimeout(() => setStatus(''), 3000);
        } catch (error) {
            setStatus('Failed to align profile');
            console.error(error);
        }
    };

    return (
        <div className="glass-panel" style={{ padding: '32px' }}>
            <h2 style={{ marginBottom: '8px' }}>Medical Passport</h2>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '32px' }}>
                This data is transmitted to nearby responders exclusively during an active SOS event.
            </p>

            <form onSubmit={handleSubmit}>
                <div className="input-group">
                    <label className="input-label">Full Name</label>
                    <input 
                        type="text" 
                        className="input-field" 
                        value={formData.name} 
                        onChange={(e) => setFormData({...formData, name: e.target.value})} 
                    />
                </div>

                <div className="input-group">
                    <label className="input-label">Age</label>
                    <input 
                        type="number" 
                        className="input-field" 
                        value={formData.age} 
                        onChange={(e) => setFormData({...formData, age: e.target.value})} 
                    />
                </div>

                <div className="input-group">
                    <label className="input-label">Blood Group</label>
                    <input 
                        type="text" 
                        className="input-field" 
                        placeholder="e.g. O+, A-"
                        value={formData.bloodGroup} 
                        onChange={(e) => setFormData({...formData, bloodGroup: e.target.value})} 
                    />
                </div>

                <div className="input-group">
                    <label className="input-label">Emergency Contact</label>
                    <input 
                        type="text" 
                        className="input-field" 
                        placeholder="e.g. John Doe - 555-1234"
                        value={formData.emergencyContact} 
                        onChange={(e) => setFormData({...formData, emergencyContact: e.target.value})} 
                    />
                </div>
                <div className="input-group">
                    <label className="input-label">Registered Contact Number</label>
                    <input 
                        type="tel" 
                        className="input-field" 
                        value={formData.phone} 
                        onChange={(e) => setFormData({...formData, phone: e.target.value})} 
                    />
                </div>

                <div className="input-group">
                    <label className="input-label">Known Allergies (Comma separated)</label>
                    <input 
                        type="text" 
                        className="input-field" 
                        placeholder="e.g. Penicillin, Peanuts"
                        value={formData.allergies} 
                        onChange={(e) => setFormData({...formData, allergies: e.target.value})} 
                    />
                </div>

                <div className="input-group">
                    <label className="input-label">Current Medications (Comma separated)</label>
                    <input 
                        type="text" 
                        className="input-field" 
                        placeholder="e.g. Insulin, Albuterol"
                        value={formData.medications} 
                        onChange={(e) => setFormData({...formData, medications: e.target.value})} 
                    />
                </div>

                <div className="input-group">
                    <label className="input-label">Pre-existing Conditions (Comma separated)</label>
                    <input 
                        type="text" 
                        className="input-field" 
                        placeholder="e.g. Asthma, Diabetes Type 1"
                        value={formData.conditions} 
                        onChange={(e) => setFormData({...formData, conditions: e.target.value})} 
                    />
                </div>

                <button type="submit" className="btn btn-primary" style={{ marginTop: '16px' }}>Save Vital Context</button>
            </form>
            
            {status && (
                <div style={{ marginTop: '16px', color: status.includes('Failed') ? 'var(--sos-red)' : 'var(--accent-green)', textAlign: 'center', fontWeight: '500' }}>
                    {status}
                </div>
            )}
        </div>
    );
}
