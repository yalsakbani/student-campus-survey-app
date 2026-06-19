// Yara Alsakbani - App.js
// Main application component for the Student Survey app. Handles routing between pages.

import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import SurveyForm from './components/SurveyForm';
import SurveyList from './components/SurveyList';
import EditSurvey from './components/EditSurvey';
import AISurveyAssistant from './components/AISurveyAssistant';
import './App.css';

function App() {
  return (
    <Router>
      <div className="App">
        <nav className="navbar">
          <h1>GMU Student Campus Survey</h1>
          <div className="nav-links">
            <Link to="/">Submit Survey</Link>
            <Link to="/surveys">View All Surveys</Link>
            <Link to="/assistant">AI Assistant</Link>
          </div>
        </nav>

        <div className="container">
          <Routes>
            <Route path="/" element={<SurveyForm />} />
            <Route path="/surveys" element={<SurveyList />} />
            <Route path="/edit/:id" element={<EditSurvey />} />
            <Route path="/assistant" element={<AISurveyAssistant />} />
          </Routes>
        </div>
      </div>
    </Router>
  );
}

export default App;