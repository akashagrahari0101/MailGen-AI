
import React, { useEffect, useState } from 'react';

const AuthContext = React.createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const userInfo = localStorage.getItem('userInfo');

        if (userInfo) {
            try {
                setUser(JSON.parse(userInfo));
            } catch (error) {
                console.error('Invalid user info:', error);
                localStorage.removeItem('userInfo');
                localStorage.removeItem('token');
            }
        }

        setLoading(false);
    }, []);

    // LOGIN
    const login = (userData, token) => {
        const authToken = token || userData.token;

        const userInfo = { ...userData };
        delete userInfo.token;

        localStorage.setItem('userInfo', JSON.stringify(userInfo));
        
        if (authToken) {
            localStorage.setItem('token', authToken);
        }

        setUser(userInfo);
    };

    // LOGOUT
    const logout = () => {
        localStorage.removeItem('userInfo');
        localStorage.removeItem('token');
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ user, loading, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => React.useContext(AuthContext);
