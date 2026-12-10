// // frontend/src/context/AppContext.jsx

// import React, { createContext, useState, useEffect, useContext } from 'react';
// import { loginUser, registerUser, logoutUser } from '../api/auth';

// const AppContext = createContext();

// const AppContextProvider = ({ children }) => {
//     const [user, setUser] = useState(null); 
//     const [loading, setLoading] = useState(true);

//     // Initial load: Check localStorage for a persistent session
//     useEffect(() => {
//         const storedUser = localStorage.getItem('currentUser');
//         if (storedUser) {
//             try {
//                 // Parse user data and set state
//                 setUser(JSON.parse(storedUser));
//             } catch (e) {
//                 console.error("Failed to parse stored user data:", e);
//                 // Clear corrupted data if parsing fails
//                 logoutUser();
//             }
//         }
//         setLoading(false);
//     }, []);

//     const handleLogin = async (credentials) => {
//         setLoading(true);
//         try {
//             const { user: userDataFromAPI } = await loginUser(credentials);
            
//             // Store comprehensive user data (including email from credentials)
//             const finalUserData = { ...userDataFromAPI, email: credentials.email };
            
//             setUser(finalUserData);
//             localStorage.setItem('currentUser', JSON.stringify(finalUserData));
//             setLoading(false);
//             return finalUserData;
//         } catch (error) {
//             setLoading(false);
//             throw error;
//         }
//     };

//     const handleLogout = () => {
//         setLoading(true);
//         logoutUser();
//         setUser(null);
//         setLoading(false);
//     };
    
//     // Derived State (for easy access in components)
//     const isAuthenticated = !!user;
//     const isOrganizer = user?.role === 'ORGANIZER';

//     return (
//         <AppContext.Provider value={{ 
//             user, 
//             isAuthenticated,
//             isOrganizer,
//             loading,
//             handleLogin, 
//             handleLogout,
//             handleRegister // Function is exposed, but state change (login) happens via handleLogin
//         }}>
//             {children}
//         </AppContext.Provider>
//     );
// };

// const useAppContext = () => useContext(AppContext);

// export { AppContextProvider, useAppContext };