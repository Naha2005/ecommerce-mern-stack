import React, { useState, useEffect, useRef, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { MessageSquare, X, Send, Sparkles, User, ShoppingBag, ArrowRight } from 'lucide-react';

const AIChatbot = ({ setPage }) => {
  const { user, API_URL } = useContext(AuthContext);
  
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      id: 'welcome',
      sender: 'ai',
      text: 'Hello! I am your AI Shopping Assistant. I can recommend products, search our catalog, track orders, or answer questions about our returns policy. Try asking: "Show keyboards" or "Recommend items".',
    }
  ]);
  
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const suggestionPills = [
    'Recommend items',
    'Track my order',
    'Show headphones',
    'Return policy'
  ];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  const handleSendMessage = async (textToSend) => {
    if (!textToSend.trim()) return;

    const userMessage = {
      id: `msg_${Math.random()}`,
      sender: 'user',
      text: textToSend,
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    try {
      const headers = { 'Content-Type': 'application/json' };
      if (user && user.token) {
        headers['Authorization'] = `Bearer ${user.token}`;
      }

      const response = await fetch(`${API_URL}/chatbot`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ message: textToSend }),
      });

      const data = await response.json();

      if (response.ok) {
        const aiMessage = {
          id: `msg_${Math.random()}`,
          sender: 'ai',
          text: data.reply,
          products: data.products || null,
        };
        setMessages(prev => [...prev, aiMessage]);
      } else {
        setMessages(prev => [...prev, {
          id: `msg_err_${Math.random()}`,
          sender: 'ai',
          text: 'Sorry, I failed to process your request. Please check your connection and try again.',
        }]);
      }
    } catch (error) {
      setMessages(prev => [...prev, {
        id: `msg_err_${Math.random()}`,
        sender: 'ai',
        text: 'Connection error. The backend server might be offline.',
      }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ position: 'fixed', bottom: '24px', right: '24px', zIndex: 1000 }}>
      {/* Floating Action Button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          style={{
            background: 'linear-gradient(135deg, var(--primary) 0%, var(--accent) 100%)',
            border: 'none',
            color: 'white',
            width: '60px',
            height: '60px',
            borderRadius: '50%',
            cursor: 'pointer',
            boxShadow: 'var(--shadow-glow), 0 8px 24px rgba(124, 77, 255, 0.4)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transition: 'all 0.3s cubic-bezier(0.25, 0.8, 0.25, 1)',
            animation: 'fadeIn 0.5s'
          }}
          onMouseOver={(e) => {
            e.currentTarget.style.transform = 'scale(1.1) rotate(5deg)';
          }}
          onMouseOut={(e) => {
            e.currentTarget.style.transform = 'scale(1) rotate(0deg)';
          }}
        >
          <MessageSquare size={24} />
        </button>
      )}

      {/* Chat Drawer Window */}
      {isOpen && (
        <div 
          className="glass-panel"
          style={{
            width: '380px',
            height: '520px',
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
            border: '1px solid var(--border-glow)',
            boxShadow: 'var(--shadow-premium), var(--shadow-glow)',
            animation: 'fadeIn 0.3s cubic-bezier(0.25, 0.8, 0.25, 1)',
            maxWidth: 'calc(100vw - 48px)'
          }}
        >
          {/* Header */}
          <div style={{
            background: 'linear-gradient(135deg, rgba(124, 77, 255, 0.15) 0%, rgba(0, 229, 255, 0.15) 100%)',
            borderBottom: '1px solid var(--border-glass)',
            padding: '16px 20px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <div style={{
                background: 'rgba(0, 229, 255, 0.15)',
                width: '32px',
                height: '32px',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                border: '1px solid var(--secondary)'
              }}>
                <Sparkles size={14} color="var(--secondary)" />
              </div>
              <div>
                <span style={{ fontWeight: 'bold', fontSize: '0.95rem', display: 'block' }}>NEON Assistant</span>
                <span style={{ fontSize: '0.75rem', color: 'var(--success)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <span style={{ width: '6px', height: '6px', background: 'var(--success)', borderRadius: '50%', display: 'inline-block' }}></span>
                  Online
                </span>
              </div>
            </div>
            
            <button
              onClick={() => setIsOpen(false)}
              style={{
                background: 'none',
                border: 'none',
                color: 'var(--text-muted)',
                cursor: 'pointer',
                padding: '4px'
              }}
              onMouseOver={(e) => e.currentTarget.style.color = 'white'}
              onMouseOut={(e) => e.currentTarget.style.color = ''}
            >
              <X size={18} />
            </button>
          </div>

          {/* Conversation History */}
          <div style={{
            flexGrow: 1,
            overflowY: 'auto',
            padding: '20px',
            display: 'flex',
            flexDirection: 'column',
            gap: '16px'
          }}>
            {messages.map((msg) => {
              const isAi = msg.sender === 'ai';
              return (
                <div 
                  key={msg.id}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignSelf: isAi ? 'flex-start' : 'flex-end',
                    maxWidth: '85%',
                    gap: '6px'
                  }}
                >
                  {/* Bubble body */}
                  <div style={{
                    background: isAi ? 'rgba(255, 255, 255, 0.03)' : 'linear-gradient(135deg, var(--primary) 0%, #651fff 100%)',
                    border: isAi ? '1px solid var(--border-glass)' : 'none',
                    padding: '12px 16px',
                    borderRadius: isAi ? '0 16px 16px 16px' : '16px 0 16px 16px',
                    fontSize: '0.88rem',
                    lineHeight: 1.5,
                    color: 'white',
                    whiteSpace: 'pre-line'
                  }}>
                    {msg.text}
                  </div>

                  {/* Bubble product cards attachment */}
                  {isAi && msg.products && (
                    <div style={{
                      display: 'flex',
                      gap: '10px',
                      overflowX: 'auto',
                      padding: '4px 0',
                      width: '280px',
                      scrollbarWidth: 'none'
                    }}>
                      {msg.products.map(p => (
                        <div 
                          key={p._id}
                          onClick={() => { setPage('product', p._id); setIsOpen(false); }}
                          style={{
                            minWidth: '130px',
                            background: 'rgba(255,255,255,0.02)',
                            border: '1px solid var(--border-glass)',
                            borderRadius: '8px',
                            padding: '8px',
                            cursor: 'pointer',
                            transition: 'var(--transition-smooth)'
                          }}
                          onMouseOver={(e) => {
                            e.currentTarget.style.borderColor = 'var(--secondary)';
                            e.currentTarget.style.transform = 'translateY(-2px)';
                          }}
                          onMouseOut={(e) => {
                            e.currentTarget.style.borderColor = 'var(--border-glass)';
                            e.currentTarget.style.transform = 'translateY(0)';
                          }}
                        >
                          <img src={p.imageUrl} alt="" style={{ width: '100%', height: '70px', objectFit: 'cover', borderRadius: '4px' }} />
                          <div style={{ 
                            fontSize: '0.75rem', 
                            fontWeight: 'bold', 
                            marginTop: '6px',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap'
                          }}>
                            {p.name}
                          </div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--secondary)', fontWeight: 'bold', marginTop: '2px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                            <span>${p.price}</span>
                            <ArrowRight size={10} />
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}

            {/* Bouncing Typing Loader */}
            {loading && (
              <div style={{ alignSelf: 'flex-start', display: 'flex', gap: '4px', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-glass)', padding: '12px 18px', borderRadius: '0 16px 16px 16px' }}>
                <span className="glow-loop" style={{ width: '6px', height: '6px', background: 'var(--secondary)', borderRadius: '50%' }}></span>
                <span className="glow-loop" style={{ width: '6px', height: '6px', background: 'var(--secondary)', borderRadius: '50%', animationDelay: '0.2s' }}></span>
                <span className="glow-loop" style={{ width: '6px', height: '6px', background: 'var(--secondary)', borderRadius: '50%', animationDelay: '0.4s' }}></span>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Quick suggestions footer */}
          {messages.length === 1 && !loading && (
            <div style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '8px',
              padding: '0 20px 12px',
            }}>
              {suggestionPills.map(pill => (
                <button
                  key={pill}
                  onClick={() => handleSendMessage(pill)}
                  className="badge"
                  style={{
                    background: 'rgba(255, 255, 255, 0.03)',
                    border: '1px solid var(--border-glass)',
                    color: 'var(--text-secondary)',
                    cursor: 'pointer',
                    padding: '6px 10px',
                    transition: 'var(--transition-smooth)'
                  }}
                  onMouseOver={(e) => {
                    e.currentTarget.style.borderColor = 'var(--primary)';
                    e.currentTarget.style.background = 'rgba(124, 77, 255, 0.05)';
                  }}
                  onMouseOut={(e) => {
                    e.currentTarget.style.borderColor = 'var(--border-glass)';
                    e.currentTarget.style.background = 'rgba(255, 255, 255, 0.03)';
                  }}
                >
                  {pill}
                </button>
              ))}
            </div>
          )}

          {/* Input Panel */}
          <div style={{
            padding: '16px 20px',
            borderTop: '1px solid var(--border-glass)',
            display: 'flex',
            gap: '10px'
          }}>
            <input
              type="text"
              placeholder="Ask me anything..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSendMessage(input)}
              style={{
                borderRadius: '50px',
                padding: '10px 18px',
                fontSize: '0.85rem'
              }}
            />
            <button
              onClick={() => handleSendMessage(input)}
              className="btn-primary"
              style={{
                width: '38px',
                height: '38px',
                borderRadius: '50%',
                padding: 0,
                flexShrink: 0
              }}
            >
              <Send size={15} />
            </button>
          </div>

        </div>
      )}
    </div>
  );
};

export default AIChatbot;
