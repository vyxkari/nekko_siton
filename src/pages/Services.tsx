import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/services.css";

const Services: React.FC = () => {
  const navigate = useNavigate();
  const [selectedService, setSelectedService] = useState<any | null>(null);

  const serviceList = [
    {
      title: "Package A",
      subtitle: "Photo & Video Coverage",
      description: "Detailed photo and video coverage from preparation, ceremony, and reception.\n100 printed photos (4R size)\nUSB containing all soft copies",
      price: "₱ 20,000",
      image: "/images/packa.png",
    },
    {
      title: "Package B",
      description: "Detailed photo and video coverage from preparation, ceremony, and reception.\nPrenup photo session included\n1 blow-up photo (A3 size)\n100 printed photos (4R size)\nUSB containing all soft copies",
      price: "₱ 30,000",
      image: "/images/packb.png",
    },
    {
      title: "Package C",
      description: "Same Day Edit (SDE) Video\nDetailed photo and video coverage from preparation to reception.\nPre-debut photo session included\n1 blow-up photo (A3 size)\n100 printed photos (4R size)\nUSB containing all soft copies",
      price: "₱ 45,000",
      image: "/images/packc.png",
    },
    {
      title: "Concept Shoot",
      description: "Photo session only (unlimited)\nWith themed decor (you can request your own theme)\nUnlimited shoot for 2 sets of outfits provided by the client\nWith soft edited copies\n\nFreebies:\n• 1pc blow up A3 size\n• 6pcs 4R size",
      price: "₱ 7,000",
      image: "/images/kids.png",
    },
    {
      title: "Classic Portrait",
      description: "Unlimited Shots\nWith soft and hard copies\n\nFREEBIE: Video behind the scenes from our TikTok account",
      price: "₱ 7,000",
      image: "/images/classicP.png",
    },
  ];

  const handleServiceClick = (service: any) => {
    setSelectedService(service);
  };

  const closeModal = () => {
    setSelectedService(null);
  };

  const handleBookNow = () => {
    // Navigate to booking, potentially passing the service name via state
    navigate("/booking", { state: { service: selectedService?.title } });
  };

  const handleSignUp = () => {
    navigate("/login");
  };

  const handleLogin = () => {
    navigate("/login");
  };

  return (
    <div className="services-container">
      <h1 className="services-title">Our Services</h1>

      {serviceList.map((service, index) => (
        <div
          className={`service-card ${index % 2 === 1 ? "reverse" : ""}`}
          key={index}
          onClick={() => handleServiceClick(service)}
          style={{ cursor: "pointer" }}
        >
          <img src={service.image} className="service-img" alt={service.title} />

          <div className="service-info">
            <h2>{service.title}</h2>
            <p style={{ whiteSpace: "pre-line" }}>{service.description}</p>
            <span className="service-price">{service.price}</span>
          </div>
        </div>
      ))}

      {/* Modal */}
      {selectedService && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <button className="close-modal-btn" onClick={closeModal}>&times;</button>
            <h2>{selectedService.title}</h2>
            <p className="modal-subtitle">What would you like to do?</p>

            <div className="modal-actions">
              <button className="modal-btn book-btn" onClick={handleBookNow}>
                Book Now
              </button>
              <button className="modal-btn signup-btn" onClick={handleSignUp}>
                Sign Up
              </button>
              <button className="modal-btn login-btn" onClick={handleLogin}>
                Log In
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Services;
