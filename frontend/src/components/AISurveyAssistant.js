// Yara Alsakbani - AISurveyAssistant.js
// Chat-based AI assistant interface for the Student Survey system.
// Allows users to create, read, update, and delete surveys using natural language.
// Communicates with the LangGraph agent backend at /agent/query.


import React, { useState, useRef, useEffect } from 'react';

const AGENT_URL = process.env.REACT_APP_AGENT_URL || 'http://localhost:8002';

function AISurveyAssistant() {
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: "Hi! I'm your AI Survey Assistant. I can help you create, search, update, and delete survey records using natural language. What would you like to do?"
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [conversationHistory, setConversationHistory] = useState([]);
  const [draftSurvey, setDraftSurvey] = useState(null);
  const [pendingConfirmation, setPendingConfirmation] = useState(null);
  const [targetSurveyId, setTargetSurveyId] = useState(null);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async (messageText) => {
    const text = messageText || input.trim();
    if (!text) return;

    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: text }]);
    setLoading(true);

    try {
      const response = await fetch(`${AGENT_URL}/agent/query`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          conversation_history: conversationHistory,
          draft_survey: draftSurvey,
          pending_confirmation: pendingConfirmation,
          target_survey_id: targetSurveyId
        })
      });

      const data = await response.json();

      setMessages(prev => [...prev, { role: 'assistant', content: data.response }]);
      setConversationHistory(data.conversation_history || []);
      setDraftSurvey(data.draft_survey || null);
      setPendingConfirmation(data.pending_confirmation || null);
      setTargetSurveyId(data.target_survey_id || null);
    } catch (error) {
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: 'Sorry, I encountered an error connecting to the agent. Please try again.'
      }]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const examplePrompts = [
    "Create a survey for John Doe...",
    "Show all surveys where students liked dorms",
    "Update John Doe's recommendation to Likely",
    "Delete John Doe's survey"
  ];

  return (
    <div style={{ display: 'flex', height: 'calc(100vh - 80px)', fontFamily: 'Inter, sans-serif' }}>
      {/* Left Panel */}
      <div style={{
        width: '280px', minWidth: '280px', background: '#f8f9fa',
        borderRight: '1px solid #dee2e6', padding: '24px', overflowY: 'auto'
      }}>
        <h2 style={{ color: '#006633', marginTop: 0, fontSize: '18px' }}>AI Survey Assistant</h2>

        <div style={{ marginBottom: '24px' }}>
          <h4 style={{ color: '#333', fontSize: '14px', marginBottom: '8px' }}>What you can do:</h4>
          <ul style={{ paddingLeft: '16px', color: '#555', fontSize: '13px', lineHeight: '1.8' }}>
            <li>Create a new survey</li>
            <li>Search surveys</li>
            <li>Update survey records</li>
            <li>Delete survey records</li>
          </ul>
        </div>

        <div style={{ marginBottom: '24px' }}>
          <h4 style={{ color: '#333', fontSize: '14px', marginBottom: '8px' }}>To create a survey, include:</h4>
          <ul style={{ paddingLeft: '16px', color: '#555', fontSize: '13px', lineHeight: '1.8' }}>
            <li>Full name</li>
            <li>Address</li>
            <li>Phone & Email</li>
            <li>Survey date</li>
            <li>What they liked most</li>
            <li>How they heard about us</li>
            <li>Recommendation likelihood</li>
          </ul>
        </div>

        <div>
          <h4 style={{ color: '#333', fontSize: '14px', marginBottom: '8px' }}>Example prompts:</h4>
          {examplePrompts.map((prompt, i) => (
            <div
              key={i}
              onClick={() => sendMessage(prompt)}
              style={{
                background: '#fff', border: '1px solid #dee2e6', borderRadius: '6px',
                padding: '8px 10px', marginBottom: '8px', fontSize: '12px', color: '#006633',
                cursor: 'pointer', transition: 'background 0.2s'
              }}
              onMouseEnter={e => e.target.style.background = '#e8f5e9'}
              onMouseLeave={e => e.target.style.background = '#fff'}
            >
              {prompt}
            </div>
          ))}
        </div>
      </div>

      {/* Main Chat Panel */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', background: '#fff' }}>
        {/* Chat header */}
        <div style={{
          padding: '16px 24px', borderBottom: '1px solid #dee2e6',
          background: '#006633', color: '#fff'
        }}>
          <h3 style={{ margin: 0, fontSize: '16px' }}>Chat Conversation</h3>
        </div>

        {/* Messages */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {messages.map((msg, i) => (
            <div key={i} style={{
              display: 'flex', justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start'
            }}>
              <div style={{
                maxWidth: '70%', padding: '12px 16px', borderRadius: '12px', fontSize: '14px', lineHeight: '1.6',
                background: msg.role === 'user' ? '#006633' : '#f1f3f4',
                color: msg.role === 'user' ? '#fff' : '#333',
                whiteSpace: 'pre-wrap'
              }}>
                {msg.content}
              </div>
            </div>
          ))}
          {loading && (
            <div style={{ display: 'flex', justifyContent: 'flex-start' }}>
              <div style={{
                background: '#f1f3f4', padding: '12px 16px', borderRadius: '12px', fontSize: '14px', color: '#666'
              }}>
                Thinking...
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input area */}
        <div style={{ padding: '16px 24px', borderTop: '1px solid #dee2e6', display: 'flex', gap: '12px' }}>
          <textarea
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Type your request here... (Press Enter to send)"
            rows={2}
            style={{
              flex: 1, padding: '10px 14px', borderRadius: '8px', border: '1px solid #dee2e6',
              fontSize: '14px', resize: 'none', fontFamily: 'inherit', outline: 'none'
            }}
          />
          <button
            onClick={() => sendMessage()}
            disabled={loading || !input.trim()}
            style={{
              padding: '10px 24px', background: loading || !input.trim() ? '#ccc' : '#006633',
              color: '#fff', border: 'none', borderRadius: '8px', fontSize: '14px',
              cursor: loading || !input.trim() ? 'not-allowed' : 'pointer', fontWeight: '600'
            }}
          >
            Send
          </button>
        </div>
      </div>
    </div>
  );
}

export default AISurveyAssistant;