// Yara Alsakbani - EditSurvey.js
// Component that loads an existing survey by ID and allows the user to update and save changes.

import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getSurvey, updateSurvey } from '../api';

const US_STATES = [
  'AL','AK','AZ','AR','CA','CO','CT','DE','FL','GA','HI','ID','IL','IN','IA',
  'KS','KY','LA','ME','MD','MA','MI','MN','MS','MO','MT','NE','NV','NH','NJ',
  'NM','NY','NC','ND','OH','OK','OR','PA','RI','SC','SD','TN','TX','UT','VT',
  'VA','WA','WV','WI','WY','DC'
];

const LIKED_OPTIONS = ['students', 'location', 'campus', 'atmosphere', 'dorm rooms', 'sports'];
const INTEREST_OPTIONS = ['friends', 'television', 'internet', 'other'];
const LIKELIHOOD_OPTIONS = ['Very Likely', 'Likely', 'Unlikely'];

export default function EditSurvey() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    getSurvey(id).then((res) => {
      const data = res.data;
      setForm({
        ...data,
        liked_most: data.liked_most ? data.liked_most.split(',') : [],
      });
    }).catch(() => setError('Failed to load survey.'));
  }, [id]);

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
    try {
      const payload = { ...form, liked_most: form.liked_most.join(',') };
      await updateSurvey(id, payload);
      setSuccess(true);
      setTimeout(() => navigate('/surveys'), 1500);
    } catch {
      setError('Failed to update survey.');
    }
  };

  if (!form) return <div className="loading">Loading...</div>;
  if (error) return <div className="error-box">{error}</div>;

  return (
    <div className="form-wrapper">
      <h2>Edit Survey — {form.first_name} {form.last_name}</h2>
      {success && <div className="success-box">Survey updated! Redirecting...</div>}

      <form onSubmit={handleSubmit} className="survey-form">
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
                {US_STATES.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>ZIP Code *</label>
              <input name="zip_code" value={form.zip_code} onChange={handleChange} required />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Telephone *</label>
              <input name="telephone" value={form.telephone} onChange={handleChange} required />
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
                />
                {opt.charAt(0).toUpperCase() + opt.slice(1)}
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset>
          <legend>Likelihood of recommending?</legend>
          <div className="radio-group">
            {LIKELIHOOD_OPTIONS.map((opt) => (
              <label key={opt} className="radio-label">
                <input
                  type="radio"
                  name="recommendation_likelihood"
                  value={opt}
                  checked={form.recommendation_likelihood === opt}
                  onChange={handleChange}
                />
                {opt}
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset>
          <legend>Additional Comments</legend>
          <div className="form-group">
            <textarea
              name="additional_comments"
              value={form.additional_comments || ''}
              onChange={handleChange}
              rows={4}
            />
          </div>
        </fieldset>

        <div className="form-actions">
          <button type="submit" className="btn btn-primary btn-large">Save Changes</button>
          <button type="button" className="btn btn-secondary" onClick={() => navigate('/surveys')}>
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
