// Yara Alsakbani - SurveyList.js
// Component that displays all submitted surveys and provides options to edit or delete each one.

import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getAllSurveys, deleteSurvey } from '../api';

export default function SurveyList() {
  const [surveys, setSurveys] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const fetchSurveys = async () => {
    try {
      const res = await getAllSurveys();
      setSurveys(res.data);
    } catch {
      setError('Failed to load surveys.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchSurveys(); }, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this survey?')) return;
    try {
      await deleteSurvey(id);
      setSurveys((prev) => prev.filter((s) => s.id !== id));
    } catch {
      alert('Failed to delete survey.');
    }
  };

  if (loading) return <div className="loading">Loading surveys...</div>;
  if (error) return <div className="error-box">{error}</div>;
  if (surveys.length === 0) return <div className="empty-state"><h3>No surveys submitted yet.</h3></div>;

  return (
    <div className="list-wrapper">
      <h2>All Submitted Surveys ({surveys.length})</h2>
      <div className="survey-grid">
        {surveys.map((s) => (
          <div key={s.id} className="survey-card">
            <div className="card-header">
              <h3>{s.first_name} {s.last_name}</h3>
              <span className="badge">{s.recommendation_likelihood}</span>
            </div>
            <div className="card-body">
              <p><strong>Email:</strong> {s.email}</p>
              <p><strong>Phone:</strong> {s.telephone}</p>
              <p><strong>Location:</strong> {s.city}, {s.state} {s.zip_code}</p>
              <p><strong>Date:</strong> {s.date_of_survey}</p>
              <p><strong>Liked most:</strong> {s.liked_most}</p>
              <p><strong>Heard via:</strong> {s.interested_through}</p>
              {s.additional_comments && <p><strong>Comments:</strong> {s.additional_comments}</p>}
            </div>
            <div className="card-actions">
              <button className="btn btn-secondary" onClick={() => navigate(`/edit/${s.id}`)}>
                Edit
              </button>
              <button className="btn btn-danger" onClick={() => handleDelete(s.id)}>
				Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
