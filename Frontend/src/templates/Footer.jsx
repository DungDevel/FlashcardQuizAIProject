import React from 'react';
import { ChatCircleDots, Envelope, Phone, GithubLogo, FacebookLogo, TwitterLogo } from "phosphor-react";
import "./footer.css";

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="footer-main">
      <div className="footer-container">
        <div className="footer-grid">
          <div className="footer-section brand-info">
            <h3 className="footer-logo">SEFQS<span>.</span></h3>
            <p className="footer-desc">
              Smart English learning powered by AI. Automate your flashcards and quizzes to remember longer and learn deeper with less effort.
            </p>
            <div className="social-icons">
              <a href="#github"><GithubLogo size={24} weight="fill" /></a>
              <a href="#facebook"><FacebookLogo size={24} weight="fill" /></a>
              <a href="#twitter"><TwitterLogo size={24} weight="fill" /></a>
            </div>
          </div>
          <div className="footer-section">
            <h4 className="section-title">Navigation</h4>
            <ul className="footer-links-list">
              <li><a href="/">Home</a></li>
              <li><a href="/study">Study Flashcards</a></li>
              <li><a href="/quiz">Smart Quiz</a></li>
              <li><a href="/planner">Learning Planner</a></li>
            </ul>
          </div>
          <div className="footer-section">
            <h4 className="section-title">Get in Touch</h4>
            <div className="contact-item">
              <Envelope size={20} color="var(--accent)" />
              <span>trantri2212@gmail.com</span>
            </div>
            <div className="contact-item">
              <Phone size={20} color="var(--accent)" />
              <span>+84 123 456 789</span>
            </div>
          </div>
        </div>

        <div className="footer-divider"></div>

        <div className="footer-bottom">
          <p className="copyright">© {currentYear} SEFQS - Smart English Learning System.</p>
          <div className="legal-links">
            <a href="/privacy">Privacy Policy</a>
            <a href="/terms">Terms of Service</a>
          </div>
        </div>
      </div>
    </footer>
  );
}