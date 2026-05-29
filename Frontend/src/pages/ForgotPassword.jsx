import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Lock, Envelope, Key, ArrowLeft } from "phosphor-react";
import { authService } from "../services/authService";
import FormField from "../components/FormField";
import Toast from "../components/Toast";
import SubmitButton from "../components/SubmitButton";
import "../index.css";
import "./Login.css";

export default function ForgotPassword() {
  const navigate = useNavigate();
  
  // Quản lý các bước: 1 là nhập Email, 2 là nhập OTP + Mật khẩu mới
  const [step, setStep] = useState(1);
  
  const [email, setEmail] = useState("");
  const [resetData, setResetData] = useState({ code: "", newPassword: "" });
  
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState(null);
  const [messageType, setMessageType] = useState("");

  // Bước 1: Yêu cầu gửi mã OTP
  const handleSendOTP = async (e) => {
    e.preventDefault();
    if (!email) {
      setMessage("Please enter your email");
      setMessageType("error");
      return;
    }

    setIsLoading(true);
    setMessage(null);

    try {
      const res = await authService.forgotPassword(email);
      setMessageType("success");
      setMessage(res.message || "OTP sent to your email!");
      
      // Đợi 1 chút rồi chuyển sang bước nhập OTP
      setTimeout(() => {
        setStep(2);
        setMessage(null);
        setIsLoading(false);
      }, 1500);
    } catch (errorMsg) {
      setMessage(errorMsg);
      setMessageType("error");
      setIsLoading(false);
    }
  };

  // Bước 2: Xác nhận OTP và đặt mật khẩu mới
  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (!resetData.code || !resetData.newPassword) {
      setMessage("Please fill in all fields");
      setMessageType("error");
      return;
    }

    setIsLoading(true);
    try {
      const res = await authService.resetPassword(
        email, 
        resetData.code, 
        resetData.newPassword
      );
      
      setMessageType("success");
      setMessage("Password reset successfully!");

      // Thành công thì quay về trang Login
      setTimeout(() => {
        navigate("/login");
      }, 2000);
    } catch (errorMsg) {
      setMessage(errorMsg);
      setMessageType("error");
      setIsLoading(false);
    }
  };

  return (
    <div className="container">
      <div className="infor_status">
        <Toast message={message} type={messageType} />
      </div>

      <div className="container_login">
        <h1 className="login_title">
          {step === 1 ? (
            <Envelope size={40} color={"var(--accent)"} />
          ) : (
            <Key size={40} color={"var(--accent)"} />
          )}
          {step === 1 ? "Forgot Password" : "Reset Password"}
        </h1>
        
        <p className="login_subtitle">
          {step === 1 
            ? "Enter your email to receive a reset code" 
            : "Check your email and enter the code below"}
        </p>

        {step === 1 ? (
          // FORM BƯỚC 1
          <form onSubmit={handleSendOTP} className="login_input">
            <FormField
              label="Email Address"
              name="email"
              placeholder="your-email@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disable={isLoading}
              icon={Envelope}
            />
            <div className="container_btn_login">
              <SubmitButton isLoading={isLoading} text="Send OTP Code" />
            </div>
          </form>
        ) : (
          // FORM BƯỚC 2
          <form onSubmit={handleResetPassword} className="login_input">
            <FormField
              label="OTP Code"
              name="code"
              placeholder="Enter 6-digit code"
              value={resetData.code}
              onChange={(e) => setResetData({ ...resetData, code: e.target.value })}
              disable={isLoading}
              icon={Key}
            />
            <FormField
              label="New Password"
              name="newPassword"
              type="password"
              placeholder="New password..."
              value={resetData.newPassword}
              onChange={(e) => setResetData({ ...resetData, newPassword: e.target.value })}
              disable={isLoading}
              icon={Lock}
            />
            <div className="container_btn_login">
              <SubmitButton isLoading={isLoading} text="Confirm New Password" />
            </div>
          </form>
        )}

        <p className="register_link" style={{ marginTop: "20px" }}>
          <span 
            className="link_signup" 
            onClick={() => navigate("/login")}
            style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "8px" }}
          >
            <ArrowLeft size={18} /> Back to Login
          </span>
        </p>
      </div>
    </div>
  );
}