import { createContext, useContext, useState } from "react";
import * as authService from "../services/authService";
import * as userService from "../services/userService";

const SESSION_KEY = "shopzy_session";

const readSession = () => {
  try {
    return JSON.parse(localStorage.getItem(SESSION_KEY));
  } catch {
    return null;
  }
};

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(readSession);

  // Save (or remove) the logged-in user
  const startSession = (u) => {
    setUser(u);
    if (u) localStorage.setItem(SESSION_KEY, JSON.stringify(u));
    else localStorage.removeItem(SESSION_KEY);
  };

  const login = async (credentials) => startSession(await authService.login(credentials));

  const register = async (details) => startSession(await authService.register(details));

  const logout = () => startSession(null);

  // Send the change to the API, then update the saved session
  const updateProfile = async (changes) => {
    try {
      await userService.updateUser(user.id, changes);
    } catch (err) {
      // Accounts made with Sign up do not exist on the server. That is fine, skip it.
      if (!/not found/i.test(err.message)) throw err;
    }
    const [firstName, ...rest] = changes.name.trim().split(" ");
    startSession({ ...user, ...changes, firstName, lastName: rest.join(" ") });
  };

  return (
    <AuthContext.Provider value={{ user, login, register, logout, updateProfile }}>
      {children}
    </AuthContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => useContext(AuthContext);