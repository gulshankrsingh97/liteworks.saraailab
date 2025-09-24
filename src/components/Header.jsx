import React from 'react';
import { BsCircleFill } from 'react-icons/bs';
import { Music, Zap } from 'lucide-react';

function Header({ onStart, isPlaying }) {
  return (
    <header className="dashboard-header" style={{ 
      width: "100%", 
      boxShadow: "0 2px 6px #0001", 
      background: "linear-gradient(135deg, #0a0a1a 0%, #1a1a2e 50%, #16213e 100%)",
      borderBottom: "1px solid rgba(0, 212, 255, 0.2)",
      flexDirection: "column", 
      padding: 0 
    }}>
      <div className="header-content" style={{
        display: "grid",
        gridTemplateColumns: "1fr 1fr 1fr",
        alignItems: "center",
        padding: "1rem 2rem",
        width: "100%",
        gap: "1rem"
      }}>
        {/* LEFT: Brand section with SaraAILab logo */}
        <div className="brand" style={{ 
          display: "flex", 
          alignItems: "center", 
          gap: "0.8rem",
          justifySelf: "start"
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: "0.8em" }}>
            <div className="logo-container" style={{
              position: "relative",
              width: "40px",
              height: "40px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center"
            }}>
              <img 
                src="/SaraAILab.svg" 
                alt="SaraAILab" 
                style={{ 
                  width: "32px", 
                  height: "32px",
                  transition: "all 0.3s ease"
                }}
                onError={(e) => {
                  e.target.style.display = 'none';
                  e.target.nextSibling.style.display = 'flex';
                }}
              />
              <div style={{ 
                display: "none", 
                alignItems: "center", 
                justifyContent: "center", 
                width: "32px", 
                height: "32px", 
                background: "linear-gradient(135deg, #00d4ff, #66ccff)",
                borderRadius: "8px",
                boxShadow: "0 4px 12px rgba(0, 212, 255, 0.3)"
              }}>
                <Music size={18} color="#ffffff" />
              </div>
            </div>
          </div>
          <div style={{ flex: "1", minWidth: 0 }}>
            <h1 style={{ 
              margin: 0, 
              fontSize: "1.3em", 
              fontWeight: 700, 
              letterSpacing: ".01em", 
              color: "#e0e7ef",
              background: "linear-gradient(135deg, #00d4ff, #66ccff)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis"
            }}>
              Liteworks
            </h1>
            <p style={{
              margin: 0,
              fontSize: "0.7em",
              color: "#94a3b8",
              fontWeight: 500,
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis"
            }}>
              Music Visualization
            </p>
          </div>
          <div className="status-indicator" id="connectionStatus" style={{
            display: "flex", 
            alignItems: "center", 
            gap: "6px",
            background: "rgba(0, 212, 255, 0.1)",
            border: "1px solid rgba(0, 212, 255, 0.3)",
            borderRadius: "20px",
            padding: "6px 12px",
            flex: "0 0 auto",
            minWidth: "fit-content"
          }}>
            <BsCircleFill className="status-dot" size={8} style={{ color: isPlaying ? "#10b981" : "#00d4ff" }} />
            <span style={{ 
              color: isPlaying ? "#34d399" : "#00d4ff", 
              fontWeight: 500, 
              fontSize: "0.75em",
              whiteSpace: "nowrap"
            }}>
              {isPlaying ? "Live" : "Ready"}
            </span>
          </div>
        </div>

        {/* CENTER: Controls */}
        <div className="header-controls" style={{ 
          display: "flex", 
          justifyContent: "center", 
          alignItems: "center",
          justifySelf: "center",
          gap: "12px"
        }}>
          {isPlaying ? (
            <>
              {/* Stop Button */}
              <button 
                onClick={() => onStart(false)} 
                className="btn stop-btn" 
                style={{ 
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  padding: '12px 20px', 
                  borderRadius: 16, 
                  background: 'linear-gradient(135deg, #ef4444, #dc2626)', 
                  color: '#ffffff', 
                  border: 'none', 
                  cursor: 'pointer',
                  transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                  fontWeight: 600,
                  fontSize: '0.9em',
                  boxShadow: '0 4px 15px rgba(239, 68, 68, 0.3)',
                  transform: 'translateY(0)',
                  position: 'relative',
                  overflow: 'hidden'
                }}
                onMouseEnter={(e) => {
                  e.target.style.transform = 'translateY(-2px) scale(1.02)';
                  e.target.style.boxShadow = '0 8px 25px rgba(239, 68, 68, 0.4)';
                }}
                onMouseLeave={(e) => {
                  e.target.style.transform = 'translateY(0) scale(1)';
                  e.target.style.boxShadow = '0 4px 15px rgba(239, 68, 68, 0.3)';
                }}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                  <rect x="6" y="6" width="12" height="12" rx="2"/>
                </svg>
                <span>Stop</span>
              </button>

              {/* Live Status */}
              <div style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                padding: '8px 16px',
                background: 'rgba(16, 185, 129, 0.1)',
                border: '1px solid rgba(16, 185, 129, 0.3)',
                borderRadius: '12px',
                color: '#10b981',
                fontSize: '0.85em',
                fontWeight: 500
              }}>
                <div style={{
                  width: "8px",
                  height: "8px",
                  borderRadius: "50%",
                  background: "#10b981",
                  animation: "pulse 2s infinite"
                }}></div>
                <span>Live</span>
              </div>
            </>
          ) : (
            <button 
              onClick={() => onStart(true)} 
              className="btn primary-btn" 
              style={{ 
                display: "flex",
                alignItems: "center",
                gap: "8px",
                padding: '12px 24px', 
                borderRadius: 16, 
                background: 'linear-gradient(135deg, #00d4ff, #66ccff)', 
                color: '#ffffff', 
                border: 'none', 
                cursor: 'pointer',
                transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                fontWeight: 600,
                fontSize: '0.9em',
                boxShadow: '0 4px 15px rgba(0, 212, 255, 0.3)',
                transform: 'translateY(0)',
                position: 'relative',
                overflow: 'hidden'
              }}
              onMouseEnter={(e) => {
                e.target.style.transform = 'translateY(-2px) scale(1.02)';
                e.target.style.boxShadow = '0 8px 25px rgba(0, 212, 255, 0.4)';
              }}
              onMouseLeave={(e) => {
                e.target.style.transform = 'translateY(0) scale(1)';
                e.target.style.boxShadow = '0 4px 15px rgba(0, 212, 255, 0.3)';
              }}
            >
              <Music size={16} />
              <span>Start Visualization</span>
            </button>
          )}
        </div>

        {/* RIGHT: Controls and Status */}
        <div className="header-branding" style={{ 
          display: "flex", 
          justifyContent: "flex-end", 
          alignItems: "center",
          justifySelf: "end",
          gap: "12px"
        }}>
          {/* Fullscreen Toggle */}
          <button 
            onClick={() => {
              if (!document.fullscreenElement) {
                document.documentElement.requestFullscreen();
              } else {
                document.exitFullscreen();
              }
            }}
            className="btn icon-btn"
            style={{
              width: "36px",
              height: "36px",
              borderRadius: "8px",
              background: "rgba(0, 212, 255, 0.1)",
              border: "1px solid rgba(0, 212, 255, 0.2)",
              color: "#00d4ff",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
              transition: "all 0.3s ease"
            }}
            onMouseEnter={(e) => {
              e.target.style.background = "rgba(0, 212, 255, 0.2)";
              e.target.style.transform = "scale(1.05)";
            }}
            onMouseLeave={(e) => {
              e.target.style.background = "rgba(0, 212, 255, 0.1)";
              e.target.style.transform = "scale(1)";
            }}
            title="Toggle Fullscreen"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"/>
            </svg>
          </button>

          {/* Status Dot */}
          <div className="status-dot-container" style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            width: "12px",
            height: "12px"
          }}>
            <div className="pulse-dot" style={{
              width: "8px",
              height: "8px",
              borderRadius: "50%",
              background: "linear-gradient(135deg, #00d4ff, #66ccff)",
              animation: "pulse 2s infinite"
            }}></div>
          </div>
        </div>
      </div>
    </header>
  );
}

export default Header;
