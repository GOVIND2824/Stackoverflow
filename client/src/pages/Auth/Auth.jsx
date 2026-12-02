import React, { useState } from "react";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";

import "./Auth.css";
import icon from "../../assets/logo.png";
import AboutAuth from "./AboutAuth";
import { signup, login } from "../../actions/Auth";
const Auth = () => {
  const [isSignup, setIsSignup] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleSwitch = () => {
    setError("");
    setIsSignup(!isSignup);
    setName("");
    setEmail("");
    setPassword("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (pending) return;
    setError("");
    setPending(true);
    try {
      await dispatch(isSignup ? signup({ name, email, password }, navigate) : login({ email, password }, navigate));
    } catch (err) {
      setError(err.response?.data?.message || "Could not reach the server. Please try again in a moment.");
    } finally {
      setPending(false);
    }
  };

  return (
    <section className="auth-section">
      {isSignup && <AboutAuth />}
      <div className="auth-container-2">
        <img src={icon} alt="stack overflow" className="login-logo" />
        <form onSubmit={handleSubmit}>
          {isSignup && (
            <label htmlFor="name">
              <h4>Display Name</h4>
              <input
                type="text"
                required
                id="name"
                name="name"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                }}
              />
            </label>
          )}
          <label htmlFor="email">
            <h4>Email</h4>
            <input
              type="email"
              name="email"
              required
              id="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
              }}
            />
          </label>
          <label htmlFor="password">
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <h4>Password</h4>
              {!isSignup && (
                <p style={{ color: "#007ac6", fontSize: "13px" }}>
                  forgot password?
                </p>
              )}
            </div>
            <input
              type="password"
              name="password"
              required
              id="password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
              }}
            />
            {isSignup && <p style={{ color: "#666767", fontSize:"13px"}}>password must contain atleast eight <br /> characters, including at least 1 letter and 1 <br /> number.</p>}
          </label>
          {isSignup &&(
            <label htmlFor="check">
              <input type="checkbox" id="check" />
              <p style={{fontSize:"13px"}}>Opt-in to receive occasional <br /> product updates, user research invitations, <br /> company announcements, and digests.</p>
            </label>
          )}
          {error && <p role="alert">{error}</p>}
          <button type="submit" disabled={pending} className="auth-btn">
            {pending ? "Please wait…" : isSignup ? "Sign up" : "Log in"}
          </button>
          {isSignup && (
            <p style={{ color: "#666767", fontSize:"13px"}}>By clicking "Sign up", you agree to our
               <span style={{ color: "#007ac6"}}> terms of <br /> service</span>,
               <span style={{ color: "#007ac6"}}> privacy policy</span> and
               <span style={{ color: "#007ac6"}}> cookie policy</span></p>
          )}
        </form>
        <p>
          {isSignup ? "Already have an account?" : "Don't have an account?"}
          <button
            type="button"
            disabled={pending}
            className="handle-switch-btn"
            onClick={handleSwitch}
          >
            {isSignup ? "Log in" : "sign up"}
          </button>
        </p>
      </div>
    </section>
  );
};

export default Auth;
