import React, { createContext, useState, useContext, useEffect } from 'react';

//You’re creating a global container to store authentication data.
const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Load user from localStorage on initial boot
  //This runs once when the app loads. [] is the syntax to say "only run once". during initial render. that array is called the dependency array.
  //[]- only run once when the component mounts. , [user] - run whenever user changes. no array - run on every render.
  //Purpose:Restore login state after page refresh.
  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    const token = localStorage.getItem('token');
    
    if (storedUser && token) {
      setUser(JSON.parse(storedUser));
    }
    setLoading(false);
  }, []);

  const login = (userData, token) => {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(userData));
    setUser(userData);
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, loading, isAuthenticated: !!user }}>
      {!loading && children}
    </AuthContext.Provider>
  );
};

// Custom hook for easy access in any component
export const useAuth = () => useContext(AuthContext);