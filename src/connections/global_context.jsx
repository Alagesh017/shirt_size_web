import React, { createContext, useState } from 'react';
const GlobalContext = createContext();
export const GlobalProvider = ({ children }) => {
  const [globalValue, setGlobalValue] = useState('http://127.0.0.1:5000');
  return (
    <GlobalContext.Provider value={{ globalValue, setGlobalValue }}>
      {children}
    </GlobalContext.Provider>
  );
};
export default GlobalContext;