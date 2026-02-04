import { useState, useEffect, useCallback, useRef } from 'react';
import SockJS from 'sockjs-client';
import { Client } from '@stomp/stompjs';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '';

/**
 * Custom hook for WebSocket connection to live analytics
 */
export const useLiveAnalytics = (enabled = true) => {
  const [liveData, setLiveData] = useState(null);
  const [connected, setConnected] = useState(false);
  const [error, setError] = useState(null);
  const clientRef = useRef(null);

  const connect = useCallback(() => {
    if (!enabled) return;

    try {
      const client = new Client({
        webSocketFactory: () => new SockJS(`${API_BASE_URL}/ws`),
        reconnectDelay: 5000,
        heartbeatIncoming: 4000,
        heartbeatOutgoing: 4000,
        onConnect: () => {
          setConnected(true);
          setError(null);
          console.log('WebSocket connected to analytics');
          
          // Subscribe to live analytics topic
          client.subscribe('/topic/analytics/live', (message) => {
            try {
              const data = JSON.parse(message.body);
              setLiveData(data);
            } catch (e) {
              console.error('Failed to parse live analytics message', e);
            }
          });
        },
        onDisconnect: () => {
          setConnected(false);
          console.log('WebSocket disconnected');
        },
        onStompError: (frame) => {
          setError(frame.headers['message'] || 'WebSocket error');
          console.error('STOMP error', frame);
        },
      });

      client.activate();
      clientRef.current = client;
    } catch (err) {
      setError(err.message);
      console.error('Failed to connect WebSocket', err);
    }
  }, [enabled]);

  const disconnect = useCallback(() => {
    if (clientRef.current) {
      clientRef.current.deactivate();
      clientRef.current = null;
      setConnected(false);
    }
  }, []);

  useEffect(() => {
    connect();
    return () => disconnect();
  }, [connect, disconnect]);

  return {
    liveData,
    connected,
    error,
    reconnect: connect,
  };
};

export default useLiveAnalytics;
