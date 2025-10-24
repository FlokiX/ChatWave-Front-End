import React from 'react';

const ChatInput = ({ newMessage, setNewMessage, handleSendMessage }) => {
  return (
    <div style={{
      padding: '8px 12px',
      backgroundColor: '#f5f5f5',
      borderTop: '1px solid #e0e0e0',
    }}>
      <form onSubmit={handleSendMessage} style={{ display: 'flex', gap: '8px' }}>
        <input
          type="text"
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
          placeholder="Написать сообщение..."
          style={{
            flex: 1,
            padding: '10px 14px',
            borderRadius: '20px',
            border: 'none',
            backgroundColor: '#fff',
            fontSize: '14px',
            outline: 'none',
            boxShadow: 'inset 0 1px 2px rgba(0,0,0,0.1)',
          }}
        />
        <button
          type="submit"
          style={{
            width: '40px',
            height: '40px',
            borderRadius: '50%',
            border: 'none',
            backgroundColor: '#0088cc',
            color: '#fff',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
            <path d="M22 2L11 13" stroke="white" strokeWidth="2" strokeLinecap="round"/>
            <path d="M22 2L15 22L11 13L2 9L22 2Z" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </button>
      </form>
    </div>
  );
};

export default ChatInput;