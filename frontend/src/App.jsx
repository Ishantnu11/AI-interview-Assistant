import React, { useState, useRef, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, MeshDistortMaterial, Sphere, Stars } from '@react-three/drei';
import ReactMarkdown from 'react-markdown';
import './App.css';

// 3D Abstract Shape Component
const AbstractShape = () => {
  const meshRef = useRef();

  useFrame((state, delta) => {
    meshRef.current.rotation.x += delta * 0.2;
    meshRef.current.rotation.y += delta * 0.3;
  });

  return (
    <Sphere ref={meshRef} args={[1.5, 64, 64]} position={[0, 0, 0]}>
      <MeshDistortMaterial
        color="#66fcf1"
        attach="material"
        distort={0.4}
        speed={1.5}
        roughness={0.2}
        metalness={0.8}
      />
    </Sphere>
  );
};

// Main Application Component
function App() {
  const [view, setView] = useState('setup'); // setup, interview, evaluation
  const [jobRole, setJobRole] = useState('');
  const [interviewType, setInterviewType] = useState('Technical');
  
  // Chat State
  const [messages, setMessages] = useState([]);
  const [inputVal, setInputVal] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [evaluation, setEvaluation] = useState('');
  
  const chatEndRef = useRef(null);

  // Auto-scroll to bottom of chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleStart = () => {
    const role = jobRole.trim() || 'Software Engineer';
    setView('interview');
    const initialMessage = {
      role: 'assistant',
      content: `Hello! I will be conducting your ${interviewType} interview for the ${role} position today. To start, could you please introduce yourself and tell me about your background?`
    };
    setMessages([initialMessage]);
  };

  const sendMessage = async () => {
    if (!inputVal.trim()) return;

    const userMsg = { role: 'user', content: inputVal };
    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setInputVal('');
    setIsLoading(true);

    try {
      const response = await fetch('http://127.0.0.1:8000/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: newMessages,
          job_role: jobRole,
          interview_type: interviewType
        })
      });

      const data = await response.json();
      setMessages([...newMessages, { role: 'assistant', content: data.reply }]);
    } catch (error) {
      console.error("Error communicating with backend:", error);
      setMessages([...newMessages, { role: 'assistant', content: "Sorry, I am having trouble connecting to my servers right now." }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleEndInterview = async () => {
    setIsLoading(true);
    setView('evaluation');
    try {
      const response = await fetch('http://127.0.0.1:8000/api/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: messages,
          job_role: jobRole,
          interview_type: interviewType
        })
      });

      const data = await response.json();
      setEvaluation(data.evaluation);
    } catch (error) {
       setEvaluation("### Error\nCould not generate evaluation. Please check if the backend is running and the API key is set.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="app-container">
      {/* 3D Background Layer */}
      <div className="canvas-container">
        <Canvas camera={{ position: [0, 0, 5] }}>
          <ambientLight intensity={0.5} />
          <directionalLight position={[10, 10, 5]} intensity={1} />
          <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />
          <AbstractShape />
          <Environment preset="city" />
        </Canvas>
      </div>

      {/* UI Foreground Layer */}
      <div className="ui-layer">
        {view === 'setup' && (
          <div className="setup-panel glass-panel">
            <h1>Synthetix AI</h1>
            <p>Your personal, multi-agent AI interview simulator. Prepare for your next big role with 3D immersive tech.</p>
            
            <div className="input-group">
              <label>Target Job Role</label>
              <input 
                value={jobRole} 
                onChange={(e) => setJobRole(e.target.value)} 
                placeholder="e.g. Senior Product Manager" 
              />
            </div>

            <div className="input-group">
              <label>Interview Type</label>
              <select value={interviewType} onChange={(e) => setInterviewType(e.target.value)}>
                <option value="Technical">Technical / Coding</option>
                <option value="Behavioral">Behavioral (STAR Method)</option>
                <option value="System Design">System Design</option>
              </select>
            </div>

            <button className="btn-primary" onClick={handleStart}>
              Start Interview
            </button>
          </div>
        )}

        {view === 'interview' && (
          <div className="setup-panel glass-panel" style={{ width: '800px', maxWidth: '90vw', height: '85vh', display: 'flex', flexDirection: 'column' }}>
             <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
               <h2 style={{ margin: 0 }}>{interviewType} Interview: {jobRole}</h2>
               <button className="btn-primary" onClick={handleEndInterview} style={{ padding: '0.5rem 1rem', background: '#ff4b4b', color: 'white' }}>
                 End Interview
               </button>
             </div>
             
             <div className="chat-messages" style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '1rem', paddingRight: '10px' }}>
                {messages.map((msg, idx) => (
                  <div key={idx} style={{
                    alignSelf: msg.role === 'user' ? 'flex-end' : 'flex-start',
                    background: msg.role === 'user' ? 'var(--accent)' : 'rgba(255,255,255,0.1)',
                    color: msg.role === 'user' ? '#000' : '#fff',
                    padding: '1rem',
                    borderRadius: '12px',
                    maxWidth: '80%',
                    lineHeight: '1.5',
                    boxShadow: msg.role === 'user' ? '0 4px 15px var(--accent-glow)' : 'none'
                  }}>
                    {msg.content}
                  </div>
                ))}
                {isLoading && (
                  <div style={{ alignSelf: 'flex-start', color: 'var(--text-muted)' }}>AI Agent is thinking...</div>
                )}
                <div ref={chatEndRef} />
             </div>

             <div className="chat-input" style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                <input 
                  style={{ flex: 1, padding: '1rem', borderRadius: '12px', border: '1px solid var(--border-color)', background: 'rgba(0,0,0,0.4)', color: 'white', outline: 'none' }}
                  type="text"
                  value={inputVal}
                  onChange={(e) => setInputVal(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
                  placeholder="Type your answer here..."
                  disabled={isLoading}
                />
                <button className="btn-primary" onClick={sendMessage} disabled={isLoading}>
                  Send
                </button>
             </div>
          </div>
        )}

        {view === 'evaluation' && (
          <div className="setup-panel glass-panel" style={{ width: '900px', maxWidth: '95vw', height: '90vh', display: 'flex', flexDirection: 'column' }}>
             <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
               <h2 style={{ margin: 0 }}>Performance Report</h2>
               <button className="btn-primary" onClick={() => { setView('setup'); setMessages([]); setEvaluation(''); }}>
                 Try Again
               </button>
             </div>
             
             <div className="evaluation-content" style={{ flex: 1, overflowY: 'auto', marginTop: '1.5rem', paddingRight: '10px' }}>
                {isLoading ? (
                  <div style={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '1rem' }}>
                    <div className="spinner" style={{ width: '50px', height: '50px', border: '5px solid var(--panel-bg)', borderTopColor: 'var(--accent)', borderRadius: '50%', animation: 'spin 1s linear infinite' }}></div>
                    <p style={{ color: 'var(--accent)' }}>Analyzing your performance with Google Gemini...</p>
                  </div>
                ) : (
                  <div className="markdown-feedback" style={{ color: 'var(--text-main)', lineHeight: '1.6' }}>
                    <ReactMarkdown>{evaluation}</ReactMarkdown>
                  </div>
                )}
             </div>
          </div>
        )}
      </div>

      <style>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
        .markdown-feedback h1, .markdown-feedback h2, .markdown-feedback h3 {
          color: var(--accent);
          margin-top: 1.5rem;
        }
        .markdown-feedback strong {
          color: var(--accent);
        }
        .markdown-feedback ul {
          padding-left: 1.2rem;
        }
        .markdown-feedback li {
          margin-bottom: 0.5rem;
        }
      `}</style>
    </div>
  );
}

export default App;
