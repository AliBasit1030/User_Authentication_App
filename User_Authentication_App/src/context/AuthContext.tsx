import React, {createContext, useState, useContext, useEffect, ReactNode} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {User, AuthContextType} from '../types';

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const STORAGE_KEY = '@user_data';

// Mock user database (in real app, this would be an API)
const mockUsers: {[key: string]: {name: string; email: string; password: string}} = {};

export const AuthProvider = ({children}: {children: ReactNode}) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    try {
      const userData = await AsyncStorage.getItem(STORAGE_KEY);
      if (userData) {
        setUser(JSON.parse(userData));
      }
    } catch (error) {
      console.error('Error loading user:', error);
    } finally {
      setLoading(false);
    }
  };

  const login = async (email: string, password: string) => {
    // Simulate API call
    await new Promise<void>(resolve => setTimeout(() => resolve(), 1000));

    const userKey = email.toLowerCase();
    const mockUser = mockUsers[userKey];

    if (!mockUser || mockUser.password !== password) {
      throw new Error('Invalid email or password');
    }

    const loggedInUser: User = {
      id: userKey,
      name: mockUser.name,
      email: mockUser.email,
    };

    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(loggedInUser));
    setUser(loggedInUser);
  };

  const signup = async (name: string, email: string, password: string) => {
    // Simulate API call
    await new Promise<void>(resolve => setTimeout(() => resolve(), 1000));

    const userKey = email.toLowerCase();

    if (mockUsers[userKey]) {
      throw new Error('User already exists');
    }

    mockUsers[userKey] = {name, email, password};

    const newUser: User = {
      id: userKey,
      name,
      email,
    };

    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(newUser));
    setUser(newUser);
  };

  const logout = async () => {
    await AsyncStorage.removeItem(STORAGE_KEY);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{user, loading, login, signup, logout}}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
