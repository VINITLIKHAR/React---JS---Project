import { createContext, useCallback, useContext, useEffect, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import toast from "react-hot-toast";
import {
  sendLoginOtp,
  verifyLoginOtp,
  logout as logoutAction,
  clearError,
} from "../redux/authSlice";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const dispatch = useDispatch();
  const { user, token, loading, error } = useSelector((state) => state.auth);

  useEffect(() => {
    if (token && user) {
      localStorage.setItem("Ghanshyam Murti Bhandar_token", token);
      localStorage.setItem("Ghanshyam Murti Bhandar_user", JSON.stringify(user));
    } else {
      localStorage.removeItem("Ghanshyam Murti Bhandar_token");
      localStorage.removeItem("Ghanshyam Murti Bhandar_user");
    }
  }, [token, user]);

  const sendOtp = useCallback(
    async (mobile) => {
      try {
        const data = await dispatch(sendLoginOtp(mobile)).unwrap();

        if (data.direct_login) {
          toast.success("Login successful");
        } else {
          toast.success(`OTP sent to ${data.masked_mobile}`);
        }

        return data;
      } catch (message) {
        toast.error(message);
        return null;
      }
    },
    [dispatch]
  );

  const verifyOtp = useCallback(
    async (mobile, otp) => {
      try {
        await dispatch(verifyLoginOtp({ mobile, otp })).unwrap();
        toast.success("Login successful");
        return true;
      } catch (message) {
        toast.error(message);
        return false;
      }
    },
    [dispatch]
  );

  const logout = useCallback(() => {
    dispatch(logoutAction());
    toast.success("Logged out");
  }, [dispatch]);

  const clearAuthError = useCallback(() => {
    dispatch(clearError());
  }, [dispatch]);

  const value = useMemo(
    () => ({
      user,
      token,
      loading,
      error,
      isAuthenticated: Boolean(token),
      sendOtp,
      verifyOtp,
      logout,
      clearAuthError,
    }),
    [user, token, loading, error, sendOtp, verifyOtp, logout, clearAuthError]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside <AuthProvider>");
  }

  return context;
};