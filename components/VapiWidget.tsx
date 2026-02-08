import React, { useState, useEffect } from 'react';
import Vapi from '@vapi-ai/web';

interface VapiWidgetProps {
  apiKey?: string;
  assistantId?: string;
  config?: Record<string, unknown>;
}

const VapiWidget: React.FC<VapiWidgetProps> = ({ 
  apiKey, 
  assistantId, 
  config = {} 
}) => {
  const [vapi, setVapi] = useState<Vapi | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);

  // Initialize Vapi instance once
  useEffect(() => {
    if (!vapi) {
      // Use provided API key or default to the shared key from the requested Vapi modal link
      const vapiInstance = new Vapi(apiKey || "612d1dae-2848-4e6e-9f2c-480d8250d48a");
      setVapi(vapiInstance);

      // Event listeners
      vapiInstance.on('call-start', handleCallStart);

      vapiInstance.on('call-end', handleCallEnd);

      vapiInstance.on('error', (error) => {
        console.error('Vapi error:', error);
        setIsConnecting(false);
      });

      return () => {
        vapiInstance?.stop();
      };
    }
  }, [apiKey, vapi]);

  const startCall = async () => {
    if (vapi) {
      setIsConnecting(true);
      
      // Add timeout to prevent infinite loading
      const timeoutId = setTimeout(() => {
        setIsConnecting(false);
        console.error('Connection timeout - taking too long to connect');
      }, 10000); // 10 second timeout
      
      try {
        // Use provided assistantId or default to the requested assistant
        await vapi.start(assistantId || "4633f754-f0ed-49d7-a315-24f4da3e5592");
        clearTimeout(timeoutId);
      } catch (error) {
        console.error('Failed to start call:', error);
        setIsConnecting(false);
        clearTimeout(timeoutId);
      }
    }
  };

  const endCall = () => {
    if (vapi) {
      vapi.stop();
    }
  };

  const handleCallStart = () => {
    setIsConnected(true)
    setIsConnecting(false)
  }

  const handleCallEnd = () => {
    setIsConnected(false)
    setIsConnecting(false)
  }

  return (
    <div 
      data-vapi-widget
      style={{
        position: 'fixed',
        bottom: '24px',
        right: '24px',
        zIndex: 1000,
        fontFamily: 'Arial, sans-serif',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'flex-end',
        gap: '12px'
      }}
    >
      
      <button
        onClick={isConnected ? endCall : startCall}
        disabled={isConnecting}
        style={{
          background: isConnecting ? '#ccc' : (isConnected ? '#ff4444' : '#000000'),
          color: '#fff',
          border: 'none',
          borderRadius: '50px',
          padding: '16px 24px',
          fontSize: '16px',
          fontWeight: 'bold',
          cursor: isConnecting ? 'not-allowed' : 'pointer',
          boxShadow: isConnecting ? 'none' : '0 4px 12px rgba(0, 0, 0, 0.3)',
          transition: 'all 0.3s ease',
          opacity: isConnecting ? 0.7 : 1,
        }}
        onMouseOver={(e) => {
          if (!isConnecting) {
            e.currentTarget.style.transform = 'translateY(-2px)';
            e.currentTarget.style.boxShadow = '0 6px 16px rgba(18, 165, 148, 0.4)';
          }
        }}
        onMouseOut={(e) => {
          if (!isConnecting) {
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.boxShadow = '0 4px 12px rgba(18, 165, 148, 0.3)';
          }
        }}
      >
        {isConnecting ? (
          <>
            <div style={{
              display: 'inline-block',
              width: '16px',
              height: '16px',
              border: '2px solid #fff',
              borderTop: '2px solid transparent',
              borderRadius: '50%',
              animation: 'spin 1s linear infinite',
              marginRight: '8px'
            }}></div>
            Connecting...
          </>
        ) : isConnected ? (
          'Stop talking to AI'
        ) : (
          'Talk to AI Assistant'
        )}
      </button>
      
      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};

export default VapiWidget;
