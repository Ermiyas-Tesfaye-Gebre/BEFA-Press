import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import NetInfo, { NetInfoState } from '@react-native-community/netinfo';
import { View, Text } from 'react-native';

interface OfflineContextType {
  isOffline: boolean;
  checkConnection: () => Promise<void>;
}

const OfflineContext = createContext<OfflineContextType>({
  isOffline: false,
  checkConnection: async () => {},
});

export const useOffline = () => useContext(OfflineContext);

export function OfflineProvider({ children }: { children: ReactNode }) {
  const [isOffline, setIsOffline] = useState(false);

  useEffect(() => {
    // Subscribe to network state updates
    const unsubscribe = NetInfo.addEventListener((state: NetInfoState) => {
      const offline = state.isConnected === false || (state.isConnected === true && state.isInternetReachable === false);
      setIsOffline(!!offline);
    });

    return () => {
      unsubscribe();
    };
  }, []);

  const checkConnection = async () => {
    const state = await NetInfo.fetch();
    const offline = state.isConnected === false || (state.isConnected === true && state.isInternetReachable === false);
    setIsOffline(!!offline);
  };

  return (
    <OfflineContext.Provider value={{ isOffline, checkConnection }}>
      {children}
      {isOffline && (
        <View className="bg-gray-900 px-4 py-2 flex-row items-center justify-center">
          <Text className="text-white text-xs font-medium">Offine Mode - Showing cached content</Text>
        </View>
      )}
    </OfflineContext.Provider>
  );
}

export default OfflineContext;
