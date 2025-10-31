import React, { useState } from "react";
import "./../styles/form.css";
import axios from "axios";
import renaultLogo from "./../assets/renault-group-logo.png";

export default function VisitorForm() {
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    email: "",
    company: "",
    invitorName: "",
    invitorEmail: "",
    purpose: "",
    expectedTime: "",
    securityMail: "security@renault.com",
    gadgets: [],
    gadgetDetails: "",
    withPeople: "no",
    peopleNames: "",
    formDate: "",
  });

  const [submitted, setSubmitted] = useState(false);

  const gadgetsOptions = ["Mobile", "Laptop", "Tablet", "Demo Kit", "Other"];
  const timeOptions = ["1 hr", "2 hrs", "3 hrs", "4 hrs"];

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    if (type === "checkbox") {
      let updatedGadgets = [...formData.gadgets];
      if (checked) updatedGadgets.push(value);
      else updatedGadgets = updatedGadgets.filter((g) => g !== value);
      setFormData({ ...formData, gadgets: updatedGadgets });
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const submission = { ...formData, timestamp: new Date().toLocaleString() };

    try {
      await axios.post("http://localhost:5000/api/visitor", submission);
      console.log("✅ Data sent to server successfully!");
    } catch (error) {
      console.error("❌ Error sending data to server:", error);
    }

    setSubmitted(true);
  };

  if (submitted) {
    return (
      <div className="page-bg">
        <div className="form-container" style={{ textAlign: "center" }}>
          <img src={renaultLogo} alt="Renault Logo" className="logo" />
          <h2>Renault Visitor Pass Form</h2>
          <h3 style={{ color: "#003f8a", marginTop: "40px" }}>✅ Form Submitted Successfully!</h3>
          <p>Thank you for submitting your visitor details.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="page-bg">
      <div className="form-container">
        <div className="header">
          <img src={renaultLogo} alt="Renault Logo" className="logo" />
          <h2>Renault Visitor Pass Form</h2>
        </div>

        <form onSubmit={handleSubmit} className="split-form">
          {/* LEFT SIDE */}
          <div className="form-side">
            <label>Name <span className="required">*</span></label>
            <input 
              name="name" 
              value={formData.name} 
              onChange={handleChange} 
              required 
              placeholder="Enter your full name"
            />

            <label>Phone Number <span className="required">*</span></label>
            <input 
              name="phone" 
              value={formData.phone} 
              onChange={handleChange} 
              required 
              placeholder="Enter your phone number"
            />

            <label>Email <span className="required">*</span></label>
            <input 
              name="email" 
              value={formData.email} 
              onChange={handleChange} 
              required 
              placeholder="Enter your email address"
            />

            <label>Company Name <span className="required">*</span></label>
            <input 
              name="company" 
              value={formData.company} 
              onChange={handleChange} 
              required 
              placeholder="Enter your company name"
            />

            <label>Date of Visit <span className="required">*</span></label>
            <input 
              name="formDate" 
              value={formData.formDate} 
              onChange={handleChange} 
              required 
              type="date"
            />

            <label>Any people coming with you? <span className="required">*</span></label>
            <div className="radio-group">
              <label>
                <input
                  type="radio"
                  name="withPeople"
                  value="yes"
                  checked={formData.withPeople === "yes"}
                  onChange={handleChange}
                />
                Yes
              </label>
              <label>
                <input
                  type="radio"
                  name="withPeople"
                  value="no"
                  checked={formData.withPeople === "no"}
                  onChange={handleChange}
                />
                No
              </label>
            </div>

            {formData.withPeople === "yes" && (
              <>
                <label>Names of the people with you <span className="required">*</span></label>
                <textarea
                  name="peopleNames"
                  value={formData.peopleNames}
                  onChange={handleChange}
                  required={formData.withPeople === "yes"}
                  placeholder="Enter the names of people accompanying you"
                ></textarea>
              </>
            )}
          </div>

          {/* RIGHT SIDE */}
          <div className="form-side">
            <label>Invitor Name <span className="required">*</span></label>
            <input
              name="invitorName"
              value={formData.invitorName}
              onChange={handleChange}
              required
              placeholder="Enter your invitor's name"
            />

            <label>Invitor Email <span className="required">*</span></label>
            <input
              name="invitorEmail"
              value={formData.invitorEmail}
              onChange={handleChange}
              required
              placeholder="Enter your invitor's email address"
            />

            <label>Purpose of Visit <span className="required">*</span></label>
            <textarea 
              name="purpose" 
              value={formData.purpose} 
              onChange={handleChange}
              required
              placeholder="Briefly describe the purpose of your visit"
            ></textarea>

            <label>Expected Time of Out <span className="required">*</span></label>
            <select
              name="expectedTime"
              value={formData.expectedTime}
              onChange={handleChange}
              required
            >
              <option value="">Select</option>
              {timeOptions.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>

            <label>Gadgets to Bring <span className="required">*</span></label>
            <div className="checkbox-group">
              {gadgetsOptions.map((g) => (
                <label key={g}>
                  <input
                    type="checkbox"
                    name="gadgets"
                    value={g}
                    checked={formData.gadgets.includes(g)}
                    onChange={handleChange}
                  />
                  {g}
                </label>
              ))}
            </div>

            <label>Details of the Gadgets <span className="required">*</span></label>
            <textarea
              name="gadgetDetails"
              value={formData.gadgetDetails}
              onChange={handleChange}
              required
              placeholder="Enter S.No, Make of the device (e.g., 1. Laptop - Dell XPS, 2. Mobile - iPhone 14)"
            ></textarea>

            <button type="submit">Submit</button>
          </div>
        </form>
      </div>
    </div>
  );
}