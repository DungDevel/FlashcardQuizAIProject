import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Lock, User, Envelope, Eye, EyeSlash } from "phosphor-react";
import { authService } from "../services/authService";
import FormField from "../components/FormField";
import Toast from "../components/Toast";
import SubmitButton from "../components/SubmitButton";
import "../index.css";
import "./Login.css";

export default function Register() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    email: "",
    username: "",
    password: "",
    confirmPassword: "",
  });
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
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const usernameRegex = /^[a-zA-Z0-9_]{3,20}$/;

    if (!formData.email.trim()) {
      tempErrors.email = "Email is required";
    } else if (!emailRegex.test(formData.email)) {
      tempErrors.email = "Invalid email format";
    }

    if (!formData.username.trim()) {
      tempErrors.username = "Username is required";
    } else if (!usernameRegex.test(formData.username)) {
      tempErrors.username = "3-20 characters, no spaces allowed";
    }

    if (!formData.password) {
      tempErrors.password = "Password is required";
    } else if (formData.password.length < 6) {
      tempErrors.password = "Minimum 6 characters required";
    }

    if (formData.password !== formData.confirmPassword) {
      tempErrors.confirmPassword = "Passwords do not match";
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
      const response = await authService.register(
        formData.email,
        formData.username,
        formData.password
      );
      
      setMessageType("success");
      setMessage(response.message === "Đăng ký thành công!" ? "Registration successful!" : response.message);
      
      setTimeout(() => {
        setIsLoading(false);
        navigate("/login"); 
      }, 2000);
    } catch (error) {
      setMessage(typeof error === 'string' ? error : "Registration failed");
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
          <User size={40} color={"var(--accent)"} />
          Register
        </h1>
        <p className="login_subtitle">Join SEFQS Community</p>

        <form onSubmit={handleSubmit} className="login_input">
          <FormField
            label="Email Address"
            name="email"
            type="email"
            placeholder="yourname@gmail.com"
            value={formData.email}
            onChange={handleChange}
            error={errors.email}
            disabled={isLoading} 
            icon={Envelope}
          />

          <FormField
            label="Username"
            name="username"
            placeholder="Choose a username..."
            value={formData.username}
            onChange={handleChange}
            error={errors.username}
            disabled={isLoading}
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
            disabled={isLoading}
            icon={Lock}
          >
            <span className="toggle_eye" onClick={() => !isLoading && setShowPassword(!showPassword)}>
              {showPassword ? <EyeSlash size={20} /> : <Eye size={20} />}
            </span>
          </FormField>

          <FormField
            label="Confirm Password"
            name="confirmPassword"
            placeholder="Repeat password..."
            type={showPassword ? "text" : "password"}
            value={formData.confirmPassword}
            onChange={handleChange}
            error={errors.confirmPassword}
            disabled={isLoading}
            icon={Lock}
          />

          <div className="container_btn_login">
            <SubmitButton isLoading={isLoading} text="Register Now" />
          </div>

          <p className="register_link">
            Already have an account?{" "}
            <span className="link_signup" onClick={() => navigate("/login")}>
              Sign in
            </span>
          </p>
        </form>
      </div>
    </div>
  );
}