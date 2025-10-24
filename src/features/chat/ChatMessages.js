import React from 'react';

const ChatMessages = ({ messages, userId, messagesEndRef }) => {
  return (
    <div
      style={{
        flex: 1,
        overflowY: 'auto',
        padding: '10px 16px',
        backgroundImage: 'url("https://web.telegram.org/img/pattern.png")',
        backgroundRepeat: 'repeat',
        display: 'flex',
        flexDirection: 'column',
        gap: '8px',
      }}
    >
      {messages.length === 0 ? (
        <p
          style={{
            textAlign: 'center',
            color: '#999',
            marginTop: '2rem',
            fontSize: '14px',
          }}
        >
          Нет сообщений
        </p>
      ) : (
        messages.map((msg, index) => {
          const isMine = msg.senderId === userId;
          return (
            <div
              key={msg.id || `temp-${index}`}
              style={{
                alignSelf: isMine ? 'flex-end' : 'flex-start',
                maxWidth: '80%',
                backgroundColor: isMine ? '#e2ffc7' : '#ffffff',
                color: '#000',
                padding: '8px 12px',
                borderRadius: isMine ? '7px 7px 0 7px' : '7px 7px 7px 0',
                boxShadow: '0 1px 1px rgba(0,0,0,0.1)',
                wordBreak: 'break-word',
                position: 'relative',
              }}
            >
              <div style={{ fontSize: '15px', lineHeight: '1.4', whiteSpace: 'pre-wrap' }}>
                {msg.content}
              </div>
              <div
                style={{
                  fontSize: '11px',
                  color: '#999',
                  marginTop: '4px',
                  textAlign: 'right',
                  display: 'flex',
                  justifyContent: 'flex-end',
                  alignItems: 'center',
                  gap: '4px',
                }}
              >
                {new Date(msg.sentAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}

                {isMine && (
                  <span
                    style={{
                      color: msg.isRead ? '#4caf50' : '#4fc3f7', 
                      userSelect: 'none',
                      fontWeight: 'bold',
                    }}
                    title={msg.isRead ? 'Прочитано' : 'Отправлено'}
                  >
                    {msg.isRead ? '✓✓' : '✓'}
                  </span>
                )}
              </div>
            </div>
          );
        })
      )}
      <div ref={messagesEndRef} />
    </div>
  );
};

export default ChatMessages;
