// Yara Alsakbani - SurveyForm.js
// Component that renders and handles submission of the student campus visit survey form.

import React, { useState } from 'react';
import { createSurvey } from '../api';

const US_STATES = [
  'AL','AK','AZ','AR','CA','CO','CT','DE','FL','GA','HI','ID','IL','IN','IA',
  'KS','KY','LA','ME','MD','MA','MI','MN','MS','MO','MT','NE','NV','NH','NJ',
  'NM','NY','NC','ND','OH','OK','OR','PA','RI','SC','SD','TN','TX','UT','VT',
  'VA','WA','WV','WI','WY','DC'
];

const LIKED_OPTIONS = ['students', 'location', 'campus', 'atmosphere', 'dorm rooms', 'sports'];
const INTEREST_OPTIONS = ['friends', 'television', 'internet', 'other'];
const LIKELIHOOD_OPTIONS = ['Very Likely', 'Likely', 'Unlikely'];

const defaultForm = {
  first_name: '', last_name: '', street_address: '', city: '',
  state: '', zip_code: '', telephone: '', email: '',
  date_of_survey: '', liked_most: [],
  interested_through: '', recommendation_likelihood: '',
  additional_comments: '',
};

export default function SurveyForm() {
  const [form, setForm] = useState(defaultForm);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleCheckbox = (value) => {
    setForm((prev) => {
      const current = prev.liked_most;
      return {
        ...prev,
        liked_most: current.includes(value)
          ? current.filter((v) => v !== value)
          : [...current, value],
      };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const payload = {
        ...form,
        liked_most: form.liked_most.join(','),
      };
      await createSurvey(payload);
      setSubmitted(true);
      setForm(defaultForm);
    } catch (err) {
      setError('Failed to submit survey. Please try again.');
    }
  };

  if (submitted) {
    return (
      <div className="success-box">
        <h2>Thank you for your feedback!</h2>
        <p>Your survey has been submitted successfully.</p>
        <button onClick={() => setSubmitted(false)} className="btn btn-primary">
          Submit Another Survey
        </button>
      </div>
    );
  }

  return (
    <div className="form-wrapper">
      <h2>Campus Visit Survey</h2>
      <p>Please fill out this form to share your campus visit experience.</p>
      {error && <div className="error-box">{error}</div>}

      <form onSubmit={handleSubmit} className="survey-form">
        {/* Personal Info */}
        <fieldset>
          <legend>Personal Information</legend>
          <div className="form-row">
            <div className="form-group">
              <label>First Name *</label>
              <input name="first_name" value={form.first_name} onChange={handleChange} required />
            </div>
            <div className="form-group">
              <label>Last Name *</label>
              <input name="last_name" value={form.last_name} onChange={handleChange} required />
            </div>
          </div>

          <div className="form-group">
            <label>Street Address *</label>
            <input name="street_address" value={form.street_address} onChange={handleChange} required />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>City *</label>
              <input name="city" value={form.city} onChange={handleChange} required />
            </div>
            <div className="form-group">
              <label>State *</label>
              <select name="state" value={form.state} onChange={handleChange} required>
                <option value="">Select state</option>
                {US_STATES.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>ZIP Code *</label>
              <input name="zip_code" value={form.zip_code} onChange={handleChange} required pattern="\d{5}(-\d{4})?" />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Telephone *</label>
              <input name="telephone" type="tel" value={form.telephone} onChange={handleChange} required />
            </div>
            <div className="form-group">
              <label>Email *</label>
              <input name="email" type="email" value={form.email} onChange={handleChange} required />
            </div>
          </div>

          <div className="form-group">
            <label>Date of Survey *</label>
            <input name="date_of_survey" type="date" value={form.date_of_survey} onChange={handleChange} required />
          </div>
        </fieldset>

        {/* What they liked */}
        <fieldset>
          <legend>What did you like most about the campus?</legend>
          <div className="checkbox-group">
            {LIKED_OPTIONS.map((opt) => (
              <label key={opt} className="checkbox-label">
                <input
                  type="checkbox"
                  checked={form.liked_most.includes(opt)}
                  onChange={() => handleCheckbox(opt)}
                />
                {opt.charAt(0).toUpperCase() + opt.slice(1)}
              </label>
            ))}
          </div>
        </fieldset>

        {/* How they heard */}
        <fieldset>
          <legend>How did you become interested in the university?</legend>
          <div className="radio-group">
            {INTEREST_OPTIONS.map((opt) => (
              <label key={opt} className="radio-label">
                <input
                  type="radio"
                  name="interested_through"
                  value={opt}
                  checked={form.interested_through === opt}
                  onChange={handleChange}
                  required
                />
                {opt.charAt(0).toUpperCase() + opt.slice(1)}
              </label>
            ))}
          </div>
        </fieldset>

        {/* Recommendation */}
        <fieldset>
          <legend>How likely are you to recommend this school?</legend>
          <div className="radio-group">
            {LIKELIHOOD_OPTIONS.map((opt) => (
              <label key={opt} className="radio-label">
                <input
                  type="radio"
                  name="recommendation_likelihood"
                  value={opt}
                  checked={form.recommendation_likelihood === opt}
                  onChange={handleChange}
                  required
                />
                {opt}
              </label>
            ))}
          </div>
        </fieldset>

        {/* Comments */}
        <fieldset>
          <legend>Additional Comments</legend>
          <div className="form-group">
            <textarea
              name="additional_comments"
              value={form.additional_comments}
              onChange={handleChange}
              rows={4}
              placeholder="Any additional feedback..."
            />
          </div>
        </fieldset>

        <button type="submit" className="btn btn-primary btn-large">Submit Survey</button>
      </form>
    </div>
  );
}
