import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Lock, User, Eye, EyeSlash } from "phosphor-react";
import { authService } from "../services/authService";
import FormField from "../components/FormField";
import Toast from "../components/Toast";
import SubmitButton from "../components/SubmitButton";
import "../index.css";
import "./Login.css";

export default function Login() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ username: "", password: "" });
  const [step, setStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState(null);
  const [messageType, setMessageType] = useState("");

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (errors[e.target.name]) setErrors({ ...errors, [e.target.name]: null });
  };
  const validateForm = () => {
    let tempErrors = {};
    const usernameRegex = /^[a-zA-Z0-9_]{3,20}$/;

    if (!formData.username.trim()) {
      tempErrors.username = "Username is required";
    } else if (!usernameRegex.test(formData.username)) {
      tempErrors.username = "Invalid username (3-20 characters, no spaces)";
    }

    if (!formData.password) {
      tempErrors.password = "Password is required";
    } else if (formData.password.length < 6) {
      tempErrors.password = "Password must be at least 6 characters";
    }

    setErrors(tempErrors);
    return Object.keys(tempErrors).length === 0;
  };
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsLoading(true);
    setMessage(null);

    try {
      const loginData = await authService.login(
        formData.username,
        formData.password,
      );
      localStorage.setItem("token", loginData.access_token);

      const userDataRes = await authService.verifyToken();
      const user = userDataRes.user;

      localStorage.setItem("user_id", user.id);

      setMessageType("success");
      setMessage("Login successful");

      setTimeout(() => {
        setIsLoading(false);
        if (user.role === "admin") {
          navigate("/dashboardAD");
        } else {
          navigate("/");
        }
      }, 1500);
    } catch (errorMsg) {
      const errorString =
        errorMsg.response?.data?.message || errorMsg.message || "Login failed";

      localStorage.clear();
      setMessage(errorString);
      setMessageType("error");
      setIsLoading(false);
      setTimeout(() => setMessage(null), 4000);
    }
  };

  return (
    <div className="container">
      <div className="infor_status">
        <Toast message={message} type={messageType} />
      </div>
      <div className="container_login">
        <h1 className="login_title">
          <Lock size={40} color={"var(--accent)"} />
          Login
        </h1>
        <p className="login_subtitle">Sign in to continue with SEFQS</p>
        <form onSubmit={handleSubmit} className="login_input">
          <FormField
            label="Username"
            name="username"
            placeholder="Username..."
            value={formData.username}
            onChange={handleChange}
            error={errors.username}
            disable={isLoading}
            icon={User}
          />
          <FormField
            label="Password"
            name="password"
            placeholder="*********"
            type={showPassword ? "text" : "password"}
            value={formData.password}
            onChange={handleChange}
            error={errors.password}
            disable={isLoading}
            icon={Lock}
          >
            <span
              className="toggle_eye"
              onClick={() => !isLoading && setShowPassword(!showPassword)}
            >
              {showPassword ? <EyeSlash size={20} /> : <Eye size={20} />}
            </span>
          </FormField>
          <div className="login_options">
            <label className="options_checkbox">
              <input type="checkbox" disable={isLoading} /> Remember me
            </label>
            <span
              className="forgot_pw"
              onClick={() => navigate("/forgot-password")}
              style={{ cursor: "pointer" }}
            >
              Forgot password?
            </span>
          </div>
          <div className="container_btn_login ">
            <SubmitButton isLoading={isLoading} text="Login" />
          </div>
          <p className="register_link">
            Don't have an account?{" "}
            <span className="link_signup" onClick={() => navigate("/register")}>
              Sign up
            </span>
          </p>
        </form>
      </div>
    </div>
  );
}
