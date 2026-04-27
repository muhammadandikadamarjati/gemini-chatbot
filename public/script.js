const form = document.getElementById('chat-form');
const input = document.getElementById('user-input');
const chatBox = document.getElementById('chat-box');

let conversation = [];

form.addEventListener('submit', async function (e) {
  e.preventDefault();

  const userMessage = input.value.trim();
  if (!userMessage) return;

  // Add user message to conversation history and UI
  conversation.push({ role: 'user', text: userMessage });
  appendMessage('user', userMessage);
  input.value = '';

  // Show temporary "Thinking..." bot message
  const thinkingMsg = appendMessage('bot', 'Thinking...');

  // Disable form to prevent duplicate submissions
  setFormDisabled(true);

  try {
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ conversation })
    });

    if (!response.ok) {
      throw new Error('Failed to get response from server.');
    }

    const data = await response.json();

    if (data.result) {
      // Replace "Thinking..." with actual AI response
      thinkingMsg.textContent = data.result;
      conversation.push({ role: 'model', text: data.result });
    } else {
      throw new Error('Sorry, no response received.');
    }
  } catch (err) {
    // Replace "Thinking..." with error message
    thinkingMsg.textContent = err.message || 'Sorry, no response received.';
  } finally {
    setFormDisabled(false);
    chatBox.scrollTop = chatBox.scrollHeight;
  }
});

function appendMessage(role, text) {
  const msg = document.createElement('div');
  msg.classList.add('message', role);
  msg.textContent = text;
  chatBox.appendChild(msg);
  chatBox.scrollTop = chatBox.scrollHeight;
  return msg;
}

function setFormDisabled(disabled) {
  input.disabled = disabled;
  form.querySelector('button[type="submit"]').disabled = disabled;
}

