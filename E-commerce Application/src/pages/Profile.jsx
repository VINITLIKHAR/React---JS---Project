import { useAuth } from "../contexts/AuthContext";

const Profile = () => {
  const { user, logout } = useAuth();

  return (
    <div className="container py-5">
      <h2>My Profile (temporary)</h2>
      <p>Name: {user?.name}</p>
      <p>Mobile: {user?.mobile}</p>

      <button className="btn btn-outline-danger" onClick={logout}>
        Logout
      </button>
    </div>
  );
};

export default Profile;