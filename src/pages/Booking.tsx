import React, { useState, useEffect } from "react";
import { supabase } from "../config/supabaseClient";
import { serviceList } from "../data/services";
import Calendar from 'react-calendar';
import 'react-calendar/dist/Calendar.css';
import "../styles/booking.css";

// Define the shape of the form data
interface FormData {
  name: string;
  email: string;
  phone: string;
  service: string;
  date: string;
  timeSlot: string;
  message: string;
}

const Booking: React.FC = () => {
  const [step, setStep] = useState(1);
  const [userId, setUserId] = useState<string | null>(null);
  const [formData, setFormData] = useState<FormData>({
    name: "",
    email: "",
    phone: "",
    service: "",
    date: "",
    timeSlot: "",
    message: "",
  });
  const [errors, setErrors] = useState<Partial<Record<keyof FormData, string>>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  // Define steps for the progress bar
  const totalSteps = 4; // 1: Contact, 2: Details, 3: Review, 4: Success

  // Available time slots
  const timeSlots = [
    "09:00 AM - 10:00 AM",
    "10:00 AM - 11:00 AM",
    "11:00 AM - 12:00 PM",
    "01:00 PM - 02:00 PM",
    "02:00 PM - 03:00 PM",
    "03:00 PM - 04:00 PM",
    "04:00 PM - 05:00 PM",
  ];

  useEffect(() => {
    const fetchUser = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user) {
        setUserId(session.user.id);
        // Optional: Pre-fill email if available
        setFormData(prev => ({
          ...prev,
          email: session.user.email || prev.email
        }));
      }
    };
    fetchUser();
  }, []);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    // Clear error for the field being changed
    if (errors[e.target.name as keyof FormData]) {
      setErrors({ ...errors, [e.target.name]: undefined });
    }
  };

  // Helper to format date as YYYY-MM-DD for the form data
  const formatDate = (date: Date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const handleDateChange = (value: any) => {
    // value can be a Date, Date[], null, etc. depending on props.
    // We assume single date selection here.
    if (value instanceof Date) {
      setFormData({ ...formData, date: formatDate(value) });
      if (errors.date) {
        setErrors({ ...errors, date: undefined });
      }
    }
  };

  const handleTimeSlotSelect = (slot: string) => {
    setFormData({ ...formData, timeSlot: slot });
    if (errors.timeSlot) {
      setErrors({ ...errors, timeSlot: undefined });
    }
  };

  const validateStep = (): boolean => {
    let currentErrors: Partial<Record<keyof FormData, string>> = {};
    let isValid = true;

    // Validation for Step 1 (Contact Info)
    if (step === 1) {
      if (!formData.name) {
        currentErrors.name = "Full name is required.";
        isValid = false;
      }
      if (!formData.email || !/\S+@\S+\.\S+/.test(formData.email)) {
        currentErrors.email = "Valid email is required.";
        isValid = false;
      }
      if (!formData.phone) {
        currentErrors.phone = "Phone number is required.";
        isValid = false;
      }
    }
    // Validation for Step 2 (Service Details)
    else if (step === 2) {
      if (!formData.service) {
        currentErrors.service = "Please select a service.";
        isValid = false;
      }
      if (!formData.date) {
        currentErrors.date = "Preferred date is required.";
        isValid = false;
      }
      if (!formData.timeSlot) {
        currentErrors.timeSlot = "Please select a time slot.";
        isValid = false;
      }
    }

    setErrors(currentErrors);
    return isValid;
  };

  const handleNext = () => {
    if (validateStep()) {
      setStep((prevStep) => Math.min(prevStep + 1, totalSteps));
    }
  };

  const handlePrev = () => {
    setStep((prevStep) => Math.max(prevStep - 1, 1));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (step === totalSteps - 1 && validateStep()) {
      setIsSubmitting(true);
      setSubmitError(null);

      try {
        // determine amount from service selection using serviceList
        const selected = serviceList.find((s) => s.title === formData.service)
        const parseNumber = (priceStr: string) => {
          if (!priceStr) return 0
          const match = priceStr.replace(/,/g, "").match(/(\d+)/)
          return match ? Number(match[1]) : 0
        }
        const amount = selected ? parseNumber(selected.price) : 0

        // insert booking into bookings table
        const insertPayload: any = {
          client_name: formData.name,
          email: formData.email,
          phone: formData.phone,
          service: formData.service,
          date: formData.date,
          message: formData.message,
          amount,
          status: 'pending',
          user_id: userId, // Add user_id to payload
        }

        // Append time slot to message
        insertPayload.message = `Time Slot: ${formData.timeSlot}\n${formData.message}`;

        const { data: insertResult, error: insertErr } = await supabase.from('bookings').insert([insertPayload]).select().single()
        if (insertErr) throw insertErr

        console.log('Booking saved:', insertResult)
        setIsSubmitting(false)
        setStep(totalSteps) // Move to success
      } catch (err: any) {
        console.error('Submit booking failed', err)
        setSubmitError(err?.message ?? String(err))
        setIsSubmitting(false)
      }
    }
  };

  const getServicePrice = () => {
    const selected = serviceList.find((s) => s.title === formData.service);
    return selected ? selected.price : "0";
  };

  const renderStepContent = () => {
    switch (step) {
      case 1:
        return (
          <div className="step-grid step-1-grid">
            <div className="step-header full-width">
              <h2 className="step-heading">1. Contact Info</h2>
              <p className="step-subheading">Tell us how to reach you.</p>
            </div>

            {/* Name */}
            <div className="form-group full-width">
              <label>Your Name *</label>
              <input
                type="text"
                name="name"
                placeholder="Enter your full name"
                value={formData.name}
                onChange={handleChange}
                required
              />
              {errors.name && <p className="error-message">{errors.name}</p>}
            </div>

            {/* Email */}
            <div className="form-group">
              <label>Your Email *</label>
              <input
                type="email"
                name="email"
                placeholder="example@email.com"
                value={formData.email}
                onChange={handleChange}
                required
              />
              {errors.email && <p className="error-message">{errors.email}</p>}
            </div>

            {/* Phone */}
            <div className="form-group">
              <label>Phone Number *</label>
              <input
                type="tel"
                name="phone"
                placeholder="+63 912 345 6789"
                value={formData.phone}
                onChange={handleChange}
                required
              />
              {errors.phone && <p className="error-message">{errors.phone}</p>}
            </div>
          </div>
        );
      case 2:
        return (
          <div className="step-grid step-2-grid">
            <div className="step-header full-width">
              <h2 className="step-heading">2. Select a Slot</h2>
              <p className="step-subheading">Choose your preferred service, date, and time.</p>
            </div>

            {/* Service */}
            <div className="form-group full-width">
              <label>Service *</label>
              <select
                name="service"
                value={formData.service}
                onChange={handleChange}
                required
              >
                <option value="">Select a service</option>
                {serviceList.map((s) => (
                  <option key={s.title} value={s.title}>
                    {s.title} {s.price ? `- ${s.price}` : ''}
                  </option>
                ))}
              </select>
              {errors.service && (
                <p className="error-message">{errors.service}</p>
              )}
            </div>

            {/* Date */}
            <div className="form-group">
              <label>Preferred Date *</label>
              <div className="calendar-container">
                <Calendar
                  onChange={handleDateChange}
                  value={formData.date ? new Date(formData.date) : new Date()}
                  minDate={new Date()}
                  className="custom-calendar"
                />
              </div>
              <input type="hidden" name="date" value={formData.date} />
              {formData.date && <p className="selected-date">Selected: {formData.date}</p>}
              {errors.date && <p className="error-message">{errors.date}</p>}
            </div>

            {/* Time Slots */}
            <div className="form-group">
              <label>Time Slots *</label>
              <div className="time-slots-grid">
                {timeSlots.map((slot) => (
                  <button
                    key={slot}
                    type="button"
                    className={`time-slot-btn ${formData.timeSlot === slot ? "selected" : ""}`}
                    onClick={() => handleTimeSlotSelect(slot)}
                  >
                    {slot}
                  </button>
                ))}
              </div>
              {errors.timeSlot && <p className="error-message">{errors.timeSlot}</p>}
            </div>

            {/* Message */}
            <div className="form-group full-width">
              <label>Additional Notes (optional)</label>
              <textarea
                name="message"
                placeholder="Tell us about your event, preferred time, special requirements..."
                value={formData.message}
                onChange={handleChange}
                rows={4}
              ></textarea>
            </div>
          </div>
        );
      case 3:
        return (
          <div className="step-grid step-3-grid">
            <div className="step-header full-width">
              <h2 className="step-heading">3. Booking Details</h2>
              <p className="step-subheading">Please review your appointment details.</p>
            </div>

            {submitError && <p className="error-message full-width">{submitError}</p>}

            <div className="booking-summary-card full-width summary-grid">
              <div className="summary-section">
                <h3>Selected Service</h3>
                <p>{formData.service || "N/A"}</p>
                <p className="note">1x {formData.service} – {getServicePrice()}</p>
              </div>

              <div className="summary-section">
                <h3>Studio Location</h3>
                <p><strong>Nekko Siton Studio</strong></p>
                <p>Almaciga Street, Calinan Davao City, Philippines</p>
              </div>

              <div className="summary-section">
                <h3>Appointment Date & Time</h3>
                <p><strong>Date:</strong> {formData.date ? new Date(formData.date).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }) : "N/A"}</p>
                <p><strong>Time:</strong> {formData.timeSlot || "N/A"}</p>
              </div>

              <div className="summary-section">
                <h3>Additional Notes</h3>
                <p>{formData.message || "N/A"}</p>
              </div>

              <div className="summary-section total-amount">
                <h3>Total Amount</h3>
                <p className="amount">{getServicePrice()}</p>
              </div>

              <div className="summary-section support-info">
                <h3>Need Help?</h3>
                <p>Contact us at <strong>+63 912 345 6789</strong> or chat with us for assistance.</p>
              </div>
            </div>
          </div>
        );
      case 4:
        return (
          <div className="success-message">
            <span className="success-icon">🎉</span>
            <h2 className="step-heading">Booking Submitted!</h2>
            <p className="step-subheading">
              Thank you, <strong>{formData.name}</strong>! Your request for{" "}
              <strong>{formData.service}</strong> on{" "}
              <strong>{formData.date}</strong> at <strong>{formData.timeSlot}</strong> has been received.
            </p>
            <p>
              We've sent a confirmation email to{" "}
              <strong>{formData.email}</strong> with the next steps.
            </p>
            <p className="success-note">
              Please wait for admin confirmation. Once confirmed, you can proceed with payment in your profile.
            </p>
          </div>
        );
      default:
        return <p>Error in step rendering.</p>;
    }
  };

  // Calculate completion percentage for the progress bar
  const completionPercent = Math.min(
    ((step - 1) / (totalSteps - 1)) * 100,
    100
  );

  return (
    <div className="booking-page">

      <div className="booking-content">
        <h1 className="booking-title">Book a Session</h1>
        <p className="booking-subtitle">
          Fill out the form and we'll get back to you shortly.
        </p>

        {/* Multi-Step Progress Bar */}
        {step < totalSteps && (
          <div className="progress-container">
            <div className="progress-bar-track">
              <div
                className="progress-bar-fill"
                style={{ width: `${completionPercent}%` }}
              ></div>
            </div>
            <div className="progress-steps">
              {["Contact", "Select Slot", "Details", "Finalize"].map(
                (label, index) => (
                  <div
                    key={index}
                    className={`progress-step-item ${step >= index + 1 ? "active" : ""
                      } ${step > index + 1 ? "completed" : ""}`}
                  >
                    <div className="step-circle">{index + 1}</div>
                    <span className="step-label">{label}</span>
                  </div>
                )
              )}
            </div>
          </div>
        )}

        <form className="step-form" onSubmit={handleSubmit}>
          <div className="step-content">{renderStepContent()}</div>

          {/* Navigation Buttons */}
          <div className="form-actions">
            {step > 1 && step < totalSteps && (
              <button
                type="button"
                onClick={handlePrev}
                className="action-btn prev-btn"
                style={{ marginRight: '10px' }}
              >
                ← Back
              </button>
            )}
            {step < totalSteps - 1 && (
              <button
                type="button"
                onClick={handleNext}
                className="action-btn next-btn"
              >
                Next Step →
              </button>
            )}
            {step === totalSteps - 1 && (
              <button
                type="submit"
                className="action-btn submit-btn"
                disabled={isSubmitting}
              >
                {isSubmitting ? "Submitting..." : "Proceed to Pay"}
              </button>
            )}
          </div>
        </form>
      </div>
    </div>

  );
};

export default Booking;