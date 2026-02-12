class ApiDemo {
    constructor() {
        this.ws = null;
        this.sse = null;
        this.baseUrl = 'https://jsonplaceholder.typicode.com';
        this.wsServerUrl = 'ws://localhost:8080';
        this.sseServerUrl = 'http://localhost:3000';
        this.init();
    }

    init() {
        this.updateStatus('ws-status', 'disconnected', 'Отключен');
        this.updateStatus('sse-status', 'disconnected', 'Отключен');
    }

    async fetchData(endpoint) {
        try {
            this.logError('Очистка лога');
            const response = await fetch(`${this.baseUrl}/${endpoint}`);
            
            if (!response.ok) {
                throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            }

            const data = await response.json();
            this.displayData(data);
            return data;
        } catch (error) {
            this.handleError(`Ошибка загрузки ${endpoint}: ${error.message}`);
        }
    }

    displayData(data) {
        const container = document.getElementById('ajax-results');
        container.innerHTML = '';

        data.slice(0, 10).forEach(item => { 
            const div = document.createElement('div');
            div.className = 'data-item';
            
            if (Array.isArray(data[0]) && data[0].hasOwnProperty('name')) {
                div.innerHTML = `
                    <h4>${item.name}</h4>
                    <p><strong>Email:</strong> ${item.email}</p>
                    <p><strong>Телефон:</strong> ${item.phone}</p>
                    <p><strong>Компания:</strong> ${item.company?.name || 'N/A'}</p>
                `;
            } else {
                div.innerHTML = `
                    <h4>${item.title}</h4>
                    <p>${item.body.substring(0, 100)}...</p>
                    <p><small>Автор ID: ${item.userId}</small></p>
                `;
            }
            
            container.appendChild(div);
        });
    }

    connectWebSocket() {
        if (this.ws && this.ws.readyState === WebSocket.OPEN) {
            this.ws.close();
            return;
        }

        try {
            this.ws = new WebSocket(this.wsServerUrl);
            
            this.ws.onopen = () => {
                this.updateStatus('ws-status', 'connected', 'WebSocket подключен');
            };

            this.ws.onmessage = (event) => {
                this.addMessage('server', event.data);
            };

            this.ws.onclose = () => {
                this.updateStatus('ws-status', 'disconnected', 'WebSocket отключен');
            };

            this.ws.onerror = (error) => {
                this.handleError('Ошибка WebSocket: ' + error);
            };
        } catch (error) {
            this.handleError('Не удалось подключиться к WebSocket серверу');
        }
    }

    sendWSMessage() {
        const input = document.getElementById('ws-message');
        const message = input.value.trim();
        
        if (message && this.ws?.readyState === WebSocket.OPEN) {
            this.ws.send(message);
            this.addMessage('you', message);
            input.value = '';
        }
    }

    addMessage(sender, text) {
        const messages = document.getElementById('chat-messages');
        const div = document.createElement('div');
        div.className = 'message';
        div.innerHTML = `<strong>${sender === 'you' ? 'Вы' : 'Сервер'}:</strong> ${text}`;
        messages.appendChild(div);
        messages.scrollTop = messages.scrollHeight;
    }

    connectSSE() {
        if (this.sse) {
            this.sse.close();
            return;
        }

        try {
            this.sse = new EventSource(this.sseServerUrl + '/events');
            
            this.sse.onopen = () => {
                this.updateStatus('sse-status', 'connected', 'SSE подключен');
            };

            this.sse.addEventListener('new-post', (event) => {
                this.addSSEUpdate(JSON.parse(event.data));
            });

            this.sse.onmessage = (event) => {
                this.addSSEUpdate(JSON.parse(event.data));
            };

            this.sse.onerror = () => {
                this.updateStatus('sse-status', 'disconnected', 'SSE ошибка');
            };
        } catch (error) {
            this.handleError('Не удалось подключиться к SSE');
        }
    }

    addSSEUpdate(data) {
        const updates = document.getElementById('sse-updates');
        const div = document.createElement('div');
        div.className = 'message';
        div.innerHTML = `<strong>Новое обновление:</strong> ${data.title || data.message}`;
        updates.appendChild(div);
        updates.scrollTop = updates.scrollHeight;
    }

    updateStatus(elementId, className, text) {
        const element = document.getElementById(elementId);
        element.textContent = text;
        element.className = `status ${className}`;
    }

    handleError(message) {
        const log = document.getElementById('error-log');
        const time = new Date().toLocaleTimeString();
        log.innerHTML += `<div>[${time}] ${message}</div>`;
        console.error(message);
    }

    logError(message) {
        document.getElementById('error-log').innerHTML = '';
    }
}

const apiDemo = new ApiDemo();

function loadUsers() { apiDemo.fetchData('users'); }
function loadPosts() { apiDemo.fetchData('posts'); }
function loadSelectedResource() {
    const type = document.getElementById('resource-type').value;
    apiDemo.fetchData(type);
}
function connectWebSocket() { apiDemo.connectWebSocket(); }
function connectSSE() { apiDemo.connectSSE(); }
function sendWSMessage() { apiDemo.sendWSMessage(); }
