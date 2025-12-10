import React, { useState, useEffect } from "react";
import { supabase } from "../config/supabaseClient";
import { useNavigate, useLocation } from "react-router-dom";
import "../styles/navbar.css";
import { Link } from "react-router-dom";

const Navbar: React.FC = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [isHidden, setIsHidden] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const isAdminPage = location.pathname === "/admin";

  useEffect(() => {
    const getSession = async () => {
      const { data } = await supabase.auth.getSession();
      setUser(data?.session?.user ?? null);
    };
    getSession();
    // Listen for auth changes
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    // Scroll handler
    let lastScrollY = window.scrollY;
    const handleScroll = () => {
      if (window.scrollY > 100 && window.scrollY > lastScrollY) {
        setIsHidden(true);
      } else {
        setIsHidden(false);
      }
      lastScrollY = window.scrollY;
    };

    window.addEventListener("scroll", handleScroll);

    return () => {
      listener?.subscription.unsubscribe();
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setUser(null);
    navigate("/login");
  };

  return (
    <>
      {/* Hover Trigger Zone */}
      <div 
        className="navbar-trigger" 
        onMouseEnter={() => setIsHidden(false)}
      />
      
      <nav 
        className={`navbar ${isHidden ? "hidden" : ""}`}
        onMouseEnter={() => setIsHidden(false)}
      >
        <div className="navbar-logo">
          <img src="/images/logoNeko.jpg" alt="Nekko Siton Logo" />
        </div>

        {/* Desktop Links */}
        <ul className="navbar-links">
          {!isAdminPage && (
            <>
              <li><Link to="/">Home</Link></li>
              <li><Link to="/services">Services</Link></li>
              <li><Link to="/contact">Contact</Link></li>
              <li><Link to="/gallery">Gallery</Link></li>
              <li><Link to="/booking">Booking</Link></li>
            </>
          )}
          
          {user ? (
            <>
              {!isAdminPage && <li><Link to="/profile">Profile</Link></li>}
              <li><button className="logout-btn" onClick={handleLogout}>Logout</button></li>
            </>
          ) : (
            <li><button className="login-btn red" onClick={() => navigate("/login")}>Login</button></li>
          )}
        </ul>

        {/* Hamburger Icon for Mobile */}
        <div
          className={`hamburger ${menuOpen ? "open" : ""}`}
          onClick={() => setMenuOpen(!menuOpen)}
        >
          <span></span>
          <span></span>
          <span></span>
        </div>

        {/* Mobile Dropdown Menu */}
        <div className={`mobile-menu ${menuOpen ? "show" : ""}`}>
          {!isAdminPage && (
            <>
              <Link to="/">Home</Link>
              <Link to="/services">Services</Link>
              <Link to="/contact">Contact</Link>
              <Link to="/gallery">Gallery</Link>
              <Link to="/booking">Booking</Link>
            </>
          )}
          
          {user ? (
            <>
              {!isAdminPage && <Link to="/profile">Profile</Link>}
              <button className="logout-btn" onClick={handleLogout}>Logout</button>
            </>
          ) : (
            <Link to="/login">Login</Link>
          )}
        </div>
      </nav>
    </>
  );
};

export default Navbar;