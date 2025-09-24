import React, { useState } from 'react';
import Header from './components/Header';
import Sketch from './components/Sketch';
import './App.css';

function App() {
  const [isPlaying, setIsPlaying] = useState(false);

  const handleStart = (start) => {
    setIsPlaying(start);
  };

return (
  <div className="dashboard">
    <Header onStart={handleStart} isPlaying={isPlaying} />
    <main className="dashboard-main">
      <div className="sketch-container">
        <Sketch isPlaying={isPlaying} />
      </div>
    </main>
    <footer className="dashboard-footer">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
        <span>Liteworks Music Visualization</span>
        <span style={{ color: '#00d4ff' }}>•</span>
        <span style={{ color: '#00d4ff', fontWeight: 600 }}>SARAAILAB</span>
        <span style={{ color: '#00d4ff' }}>•</span>
        <span>© 2025</span>
      </div>
    </footer>
  </div>
);
}

export default App;
