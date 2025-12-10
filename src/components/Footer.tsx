import React from "react";
import "../styles/footer.css";
import { Link, useLocation } from "react-router-dom";
import { FaFacebookF, FaTwitter, FaInstagram } from "react-icons/fa";

const Footer: React.FC = () => {
  const location = useLocation();
  const isAdminPage = location.pathname === "/admin";

  if (isAdminPage) return null;

  return (
    <footer className="footer">
      <div className="footer-content">
        {/* Brand Section */}
        <div className="footer-section brand-info">
          <div className="footer-logo">NEKKO SITON</div>
          <p className="brand-tagline">Capturing moments, creating memories.</p>
          <p className="copyright">
            &copy; {new Date().getFullYear()} Nekko Siton. All rights reserved.
          </p>
        </div>

        {/* Quick Links */}
        <div className="footer-section quick-links">
          <h3>Quick Links</h3>
          <ul>
            <li><Link to="/">Home</Link></li>
            <li><Link to="/services">Services</Link></li>
            <li><Link to="/gallery">Gallery</Link></li>
            <li><Link to="/booking">Booking</Link></li>
            <li><Link to="/contact">Contact</Link></li>
          </ul>
        </div>

        {/* Contact Info */}
        <div className="footer-section contact-info">
          <h3>Get in Touch</h3>
          <div className="contact-item">
            <span className="contact-label">Email:</span>
            <a href="mailto:info@nekositon.com">info@nekositon.com</a>
          </div>
          <div className="contact-item">
            <span className="contact-label">Phone:</span>
            <a href="tel:+1234567890">(123) 456-7890</a>
          </div>
          <div className="contact-item">
            <span className="contact-label">Studio:</span>
            <span>123 Main St, Anytown, USA</span>
          </div>
        </div>

        {/* Social Media */}
        <div className="footer-section social-media">
          <h3>Connect With Us</h3>
          <div className="social-icons">
            <a href="#" aria-label="Facebook"><FaFacebookF /></a>
            <a href="#" aria-label="Twitter"><FaTwitter /></a>
            <a href="#" aria-label="Instagram"><FaInstagram /></a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;