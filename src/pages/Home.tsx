import React from "react";
import "../styles/home.css";
import { Link } from "react-router-dom";

const Home: React.FC = () => {
  return (
    <div className="home-container">
      {/* Hero Section */}
      <section className="hero-section">
        {/* Background Scrolling Images */}
        <div className="sliding-bg">
          <img src="/images/bga.jpg" alt="bg1" />
          <img src="/images/bgb.jpg" alt="bg2" />
          <img src="/images/bgc.jpg" alt="bg3" />
          <img src="/images/bgd.jpg" alt="bg4" />
          <img src="/images/bgf.jpg" alt="bg1" />
          <img src="/images/bgi.jpg" alt="bg2" />
          <img src="/images/bga.jpg" alt="bg3" />
          <img src="/images/bgb.jpg" alt="bg4" />
        </div>

        <div className="bg-darken"></div>

        <div className="hero-content">
          <h1 className="NekoText">NEKKO SITON</h1>
          <div className="hero-text">
            <h1>Capture Moments That Matter</h1>
            <p>
              Professional photography services for weddings, portraits, and events.
            </p>
            <Link to="/booking">
              <button className="hero-button">Book a Session</button>
            </Link>
          </div>
        </div>
      </section>

      {/* About Section */}
      <section className="about-section">
        <div className="about-content">
          <h2>About Nekko Siton</h2>
          <p className="about-tagline">Capturing Life's Most Beautiful Moments</p>
          
          <div className="about-grid">
            <div className="about-text">
              <p>
                Nekko Siton Photography/Videography is a professional creative agency specializing in high-quality photography and videography services. Founded by Nekko Siton, the establishment has grown into a prominent name in the visual arts industry, offering a wide array of services that cater to various client needs. The company’s portfolio includes, but is not limited to, weddings, corporate events, family portraits, and other significant milestones, with a focus on delivering visually compelling and emotionally resonant content.

              </p>
              <p>
                With years of experience and a keen eye for detail, we strive to deliver 
                images that not only look beautiful but feel authentic. We believe that 
                every click of the shutter is an opportunity to create art that you will 
                cherish for a lifetime.
              </p>
              <div className="about-stats">
                <div className="stat-item">
                  <span className="stat-number">5+</span>
                  <span className="stat-label">Years Experience</span>
                </div>
                <div className="stat-item">
                  <span className="stat-number">100+</span>
                  <span className="stat-label">Events Covered</span>
                </div>
                <div className="stat-item">
                  <span className="stat-number">500+</span>
                  <span className="stat-label">Happy Clients</span>
                </div>
              </div>
            </div>
            <div className="about-image">
               <img src="/images/feature.jpg" alt="Nekko Siton Photography" className="about-feature-img" />
            </div>
          </div>

          {/* Milestones / Gallery Section */}
          <div className="milestones-section">
            <h3>Our Journey & Milestones</h3>
            <div className="milestones-grid">
              <div className="milestone-card">
                <div className="milestone-img-wrapper">
                  <img src="/images/before.jpg" alt="The Beginning" />
                </div>
                <h4>The Beginning</h4>
                <p>Started with a passion for capturing raw emotions.</p>
              </div>
              <div className="milestone-card">
                <div className="milestone-img-wrapper">
                  <img src="/images/bg2.jpg" alt="First Studio" />
                </div>
                <h4>First Studio</h4>
                <p>Opened our doors to provide a dedicated creative space.</p>
              </div>
              <div className="milestone-card">
                <div className="milestone-img-wrapper">
                  <img src="/images/bg3.jpg" alt="100th Wedding" />
                </div>
                <h4>100th Wedding</h4>
                <p>Celebrating love stories across the country.</p>
              </div>
              <div className="milestone-card">
                <div className="milestone-img-wrapper">
                  <img src="/images/bg4.jpg" alt="Award Winning" />
                </div>
                <h4>Award Winning</h4>
                <p>Recognized for excellence in visual storytelling.</p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;