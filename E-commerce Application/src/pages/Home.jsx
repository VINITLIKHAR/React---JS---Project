import React from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";

const Home = () => {
  const { user, isAuthenticated, logout } = useAuth();

  return (
    <div className="container py-5">
      <h2>Auth Test</h2>
      <p>Logged in: {isAuthenticated ? "Yes" : "No"}</p>
      {user && <p>Welcome, {user.name}</p>}

      {!isAuthenticated && (
        <Link to="/login" className="btn btn-primary me-2">
          Go to Login
        </Link>
      )}

      <button className="btn btn-outline-danger" onClick={logout}>
        Logout
      </button>
    </div>
  );
};

export default Home;