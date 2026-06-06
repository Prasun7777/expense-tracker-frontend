import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../services/api";

function Login() {

  const [email,setEmail] = useState("");
  const [password,setPassword] = useState("");

  const navigate = useNavigate();

  const handleLogin = async () => {

    try {

      const response = await api.post(
        "/users/login",
        {
          email,
          password
        }
      );

      localStorage.setItem(
        "token",
        response.data.token
      );

      navigate("/dashboard");

    } catch (error) {
      console.error(error);
      alert("Invalid Credentials");
    }
  };

  return (
    <div className="auth-page">

      <div className="auth-card">

        <h1 className="auth-title">
          Expense Tracker
        </h1>

        <p className="auth-subtitle">
          Track every rupee wisely
        </p>

        <input
          className="auth-input"
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e)=>setEmail(e.target.value)}
        />

        <input
          className="auth-input"
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e)=>setPassword(e.target.value)}
        />

        <button
          className="auth-btn"
          onClick={handleLogin}
        >
          Login
        </button>

        <div className="auth-link">
          <Link to="/register">
            Create New Account
          </Link>
        </div>

      </div>

    </div>
  );
}

export default Login;