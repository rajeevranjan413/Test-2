import React, { createContext, useContext, useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { io } from 'socket.io-client';

// Create a Context for Socket
const SocketContext = createContext();

export const useSocket = () => {
  return useContext(SocketContext); // This is a hook that uses the context
};

export const SocketProvider = ({ children }) => {
  const [socket, setSocket] = useState(null);
  const location = useLocation(); // Using useLocation inside a function component

  useEffect(() => {
    // Initialize socket only once when the app starts
    const newSocket = io(`${import.meta.env.VITE_API_URL}`, {
      transports: ["websocket"], // Enforce WebSocket (better performance)
    });

    // Set socket to context
    setSocket(newSocket);

    // Cleanup on unmount
    return () => {
      newSocket.disconnect();
      console.log('Disconnected socket on cleanup');
    };
  }, []);

  useEffect(() => {
    if (!location.pathname.includes('/aviator')) { // Adjust the path check as needed
      // Disconnect socket when leaving game route
      if (socket) {
        socket.disconnect();
        console.log('Disconnected from game server');
      }
    }
  }, [location, socket]); // Adding socket and location as dependencies

  return (
    <SocketContext.Provider value={socket}>
      {children}
    </SocketContext.Provider>
  );
};
