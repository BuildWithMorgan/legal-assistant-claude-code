// Config loaded from main process
let WEBHOOK_URL = '';

const chatContainer = document.getElementById('chatContainer');
const messageForm = document.getElementById('messageForm');
const messageInput = document.getElementById('messageInput');
const sendButton = document.getElementById('sendButton');
const themeToggle = document.getElementById('themeToggle');

let isLoading = false;

// Initialize app with config
async function initApp() {
  try {
    const config = await window.electronAPI.getConfig();
    WEBHOOK_URL = config.webhookUrl;

    if (!WEBHOOK_URL || WEBHOOK_URL === 'YOUR_N8N_WEBHOOK_URL_HERE') {
      console.warn('Webhook URL not configured. Please set up config.json');
    }
  } catch (error) {
    console.error('Failed to load config:', error);
  }
}

// Theme Management
function initTheme() {
  const savedTheme = localStorage.getItem('theme');
  if (savedTheme) {
    document.documentElement.setAttribute('data-theme', savedTheme);
  } else if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
    document.documentElement.setAttribute('data-theme', 'dark');
  }
}

function toggleTheme() {
  const currentTheme = document.documentElement.getAttribute('data-theme');
  const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', newTheme);
  localStorage.setItem('theme', newTheme);
}

// Initialize theme on load
initTheme();

// Initialize app config
initApp();

// Theme toggle listener
themeToggle.addEventListener('click', toggleTheme);

// Remove welcome message when first message is sent
function removeWelcome() {
  const welcome = chatContainer.querySelector('.welcome-message');
  if (welcome) {
    welcome.remove();
  }
}

// Add a message to the chat
function addMessage(content, type) {
  const messageDiv = document.createElement('div');
  messageDiv.className = `message ${type}`;
  messageDiv.textContent = content;
  chatContainer.appendChild(messageDiv);
  scrollToBottom();
  return messageDiv;
}

// Show loading indicator
function showLoading() {
  const loadingDiv = document.createElement('div');
  loadingDiv.className = 'message loading';
  loadingDiv.id = 'loadingMessage';
  loadingDiv.innerHTML = `
    <div class="typing-indicator">
      <span></span>
      <span></span>
      <span></span>
    </div>
  `;
  chatContainer.appendChild(loadingDiv);
  scrollToBottom();
}

// Remove loading indicator
function hideLoading() {
  const loadingDiv = document.getElementById('loadingMessage');
  if (loadingDiv) {
    loadingDiv.remove();
  }
}

// Scroll chat to bottom
function scrollToBottom() {
  chatContainer.scrollTop = chatContainer.scrollHeight;
}

// Send message to n8n webhook
async function sendToWebhook(message) {
  if (!WEBHOOK_URL) {
    throw new Error('Webhook URL not configured');
  }

  const url = `${WEBHOOK_URL}?message=${encodeURIComponent(message)}`;
  const response = await fetch(url, {
    method: 'GET',
  });

  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }

  // Response is plain text
  return await response.text();
}

// Handle form submission
async function handleSubmit(e) {
  e.preventDefault();

  const message = messageInput.value.trim();
  if (!message || isLoading) return;

  removeWelcome();
  addMessage(message, 'user');
  messageInput.value = '';

  isLoading = true;
  sendButton.disabled = true;
  showLoading();

  try {
    const response = await sendToWebhook(message);
    hideLoading();
    addMessage(response, 'assistant');
  } catch (error) {
    hideLoading();
    addMessage(`Error: ${error.message}`, 'error');
    console.error('Webhook error:', error);
  } finally {
    isLoading = false;
    sendButton.disabled = false;
    messageInput.focus();
  }
}

// Event listeners
messageForm.addEventListener('submit', handleSubmit);

// Allow Enter to send, Shift+Enter for new line (if we add textarea later)
messageInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && !e.shiftKey) {
    // Form will handle this via submit event
  }
});
