import React, { useState } from 'react';

const homeRemedies = {
  headache: "For a minor headache, try resting in a quiet, dark room. Drink plenty of water and apply a cold or warm compress to your head or neck. If it persists, consider over-the-counter pain relievers.",
  fever: "For a mild fever, stay hydrated and get plenty of rest. You can use a light blanket and keep the room at a comfortable temperature.",
  stomach: "For an upset stomach, try drinking clear liquids like water or ginger ale. Avoid solid foods until you feel better. Ginger or peppermint tea might help.",
  burn: "For a minor burn, cool the burn under running water for 10-15 minutes. Do not use ice. Apply a sterile bandage or aloe vera gel.",
  cough: "For a cough, stay hydrated. Drinking warm water with honey and lemon can soothe your throat. Using a humidifier can also help.",
  cold: "For a common cold, get plenty of rest and drink lots of fluids. Warm salt water gargles can help soothe a sore throat.",
  default: "I'm a simple home remedy bot. I can help with general minor cases like headaches, fever, upset stomach, minor burns, coughs, and colds. For serious medical emergencies, please consult a doctor or use the SOS feature."
};

export default function Chatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    { text: "Hi! I can suggest home remedies for minor cases (e.g., headache, fever). What do you need help with?", sender: 'bot' }
  ]);
  const [input, setInput] = useState('');

  const handleSend = () => {
    if (!input.trim()) return;

    const newMessages = [...messages, { text: input, sender: 'user' }];
    setMessages(newMessages);

    const lowerInput = input.toLowerCase();
    let reply = homeRemedies.default;

    if (lowerInput.includes('headache')) reply = homeRemedies.headache;
    else if (lowerInput.includes('fever')) reply = homeRemedies.fever;
    else if (lowerInput.includes('stomach') || lowerInput.includes('nausea')) reply = homeRemedies.stomach;
    else if (lowerInput.includes('burn')) reply = homeRemedies.burn;
    else if (lowerInput.includes('cough')) reply = homeRemedies.cough;
    else if (lowerInput.includes('cold')) reply = homeRemedies.cold;

    setTimeout(() => {
      setMessages(prev => [...prev, { text: reply, sender: 'bot' }]);
    }, 500);

    setInput('');
  };

  return (
    <div style={{ position: 'fixed', bottom: '20px', right: '20px', zIndex: 1000 }}>
      {isOpen ? (
        <div style={{ 
          width: '300px', 
          height: '400px', 
          backgroundColor: 'var(--bg-card, #1e293b)', 
          borderRadius: '12px',
          boxShadow: '0 4px 15px rgba(0,0,0,0.5)',
          display: 'flex',
          flexDirection: 'column',
          border: '1px solid rgba(255,255,255,0.1)'
        }}>
          <div style={{ padding: '15px', backgroundColor: 'var(--bg-secondary, #0f172a)', borderTopLeftRadius: '12px', borderTopRightRadius: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 style={{ margin: 0, fontSize: '1rem', color: 'white' }}>Remedy Bot</h3>
            <button onClick={() => setIsOpen(false)} style={{ background: 'none', border: 'none', color: 'white', cursor: 'pointer', fontSize: '1.2rem' }}>×</button>
          </div>
          
          <div style={{ flex: 1, padding: '15px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {messages.map((msg, idx) => (
              <div key={idx} style={{
                alignSelf: msg.sender === 'user' ? 'flex-end' : 'flex-start',
                backgroundColor: msg.sender === 'user' ? 'var(--accent-orange, #f59e0b)' : 'var(--bg-secondary, #334155)',
                color: 'white',
                padding: '8px 12px',
                borderRadius: '8px',
                maxWidth: '80%',
                fontSize: '0.9rem',
                lineHeight: '1.4'
              }}>
                {msg.text}
              </div>
            ))}
          </div>

          <div style={{ padding: '10px', borderTop: '1px solid rgba(255,255,255,0.1)', display: 'flex', gap: '5px' }}>
            <input 
              type="text" 
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              placeholder="Ask about a remedy..."
              style={{
                flex: 1,
                padding: '8px',
                borderRadius: '6px',
                border: '1px solid rgba(255,255,255,0.2)',
                backgroundColor: 'rgba(0,0,0,0.2)',
                color: 'white',
                outline: 'none'
              }}
            />
            <button 
              onClick={handleSend}
              style={{
                padding: '8px 12px',
                backgroundColor: 'var(--accent-orange, #f59e0b)',
                border: 'none',
                borderRadius: '6px',
                color: 'white',
                cursor: 'pointer'
              }}
            >
              Send
            </button>
          </div>
        </div>
      ) : (
        <button 
          onClick={() => setIsOpen(true)}
          style={{
            width: '60px',
            height: '60px',
            borderRadius: '50%',
            backgroundColor: 'var(--accent-green, #10b981)',
            color: 'white',
            border: 'none',
            boxShadow: '0 4px 10px rgba(0,0,0,0.3)',
            cursor: 'pointer',
            fontSize: '1.5rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}
        >
          💬
        </button>
      )}
    </div>
  );
}
