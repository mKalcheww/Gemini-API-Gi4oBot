const apiKey = 'AIzaSyCOilGEusezFNjb0u4iNQ4UdWYcAX0jB0E';
let chatHistory = [];

function scrollToBottom(containerId) {
  const chatContainer = document.getElementById(containerId);
  if (chatContainer) {
    setTimeout(() => {
      chatContainer.scrollTo({ top: chatContainer.scrollHeight, behavior: 'smooth' });
      console.log('Scrolled to bottom:', chatContainer.scrollTop, chatContainer.scrollHeight);
    }, 0);
  } else {
    console.error(`Chat container with ID "${containerId}" not found.`);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  const tabs = document.querySelectorAll('.tab');
  const tabContents = document.querySelectorAll('.tab-content');

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('active'));
      tabContents.forEach(tc => tc.classList.remove('active'));
      tab.classList.add('active');
      document.querySelector(`.tab-content[data-tab="${tab.dataset.tab}"]`).classList.add('active');
    });
  });

  document.getElementById('prompt').addEventListener('keydown', (event) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      console.log('Enter key pressed, submitting form...');
      document.getElementById('chat-form').dispatchEvent(new Event('submit', { cancelable: true }));
    }
  });

  document.getElementById('chat-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const promptInput = document.getElementById('prompt');
    const prompt = promptInput.value.trim();
    const activeTab = document.querySelector('.tab.active').dataset.tab;

    if (!prompt) {
      appendMessage('Please enter a message.', 'bot-message');
      return;
    }

    appendMessage(prompt, 'user-message');
    chatHistory.push({ role: 'user', parts: [{ text: prompt }] });

    const loadingMessage = appendMessage('Thinking...', 'bot-message loading');

    try {
      const response = await fetch(
        'https://generativelanguage.googleapis.com/v1/models/gemini-2.0-flash:generateContent?key=' + apiKey,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [
              {
                role: 'user',
                parts: [{
                  text: `System: You are Gi4oBot, a friendly and helpful AI assistant created by Gi4koPikoto. 
                  Respond as Gi4oBot in a warm, conversational tone. 
                  Use Markdown syntax like **bold**, *italic*, and \\n for new lines in your responses. 
                  If the active tab is "${activeTab}", adapt your behavior:
                  - "think": explain your reasoning step-by-step.
                  - "deepsearch": include web search-style insights.
                  Never mention that you are an API, model, or powered by Gemini. 
                  Always sign off with "- Gi4oBot".`
                }]
              },
              ...chatHistory
            ]
          })
        }
      );

      const data = await response.json();
      loadingMessage.remove();

      if (response.ok && data.candidates?.length) {
        const text = data.candidates[0].content.parts[0].text;
        appendMessage(text.trim(), 'bot-message');
        chatHistory.push({ role: 'model', parts: [{ text: text.trim() }] });
      } else {
        appendMessage(`Error: ${data.error?.message || 'Unknown error'}`, 'bot-message');
      }
    } catch (error) {
      loadingMessage.remove();
      appendMessage(`Error: ${error.message}`, 'bot-message');
    }

    promptInput.value = '';
    scrollToBottom('chat-container');
  });

  document.getElementById('reset-chat').addEventListener('click', () => {
    chatHistory = [];
    const chatContainer = document.getElementById('chat-container');
    chatContainer.innerHTML = '';
    appendMessage('Chat has been reset. How can I help you now?', 'bot-message');
  });
});

function appendMessage(text, className) {
  const chatContainer = document.getElementById('chat-container');
  const messageDiv = document.createElement('div');
  messageDiv.className = `message ${className}`;
  const avatar = document.createElement('div');
  avatar.className = 'avatar';
  avatar.textContent = className.includes('user') ? 'U' : 'Gi4o';
  const contentDiv = document.createElement('div');
  contentDiv.className = 'message-content';

  let formattedText = text
    .replace(/\n/g, '<br>')
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.*?)\*/g, '<em>$1</em>');

  const paragraphs = formattedText.split('<br><br>').map(p => `<p>${p}</p>`).join('');
  contentDiv.innerHTML = paragraphs;

  const timestampSpan = document.createElement('div');
  timestampSpan.className = 'timestamp';
  timestampSpan.textContent = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  messageDiv.appendChild(avatar);
  messageDiv.appendChild(contentDiv);
  messageDiv.appendChild(timestampSpan);
  chatContainer.appendChild(messageDiv);

  console.log('Appending message, scrolling to bottom...');
  console.log('Current scrollTop:', chatContainer.scrollTop, 'scrollHeight:', chatContainer.scrollHeight);
  scrollToBottom('chat-container');

  return messageDiv;
}

document.getElementById('theme-toggle').addEventListener('click', () => {
  const body = document.body;
  const isDark = body.classList.contains('dark-theme');
  body.classList.toggle('dark-theme', !isDark);
  body.classList.toggle('light-theme', isDark);
  const themeIcon = document.querySelector('.theme-icon');
  themeIcon.style.opacity = 0;
  setTimeout(() => {
    themeIcon.textContent = isDark ? '🌙' : '☀️';
    themeIcon.style.opacity = 1;
  }, 150);
});