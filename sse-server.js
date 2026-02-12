const express = require('express');
const cors = require('cors');

const app = express();
app.use(cors());

let postCounter = 1;

app.get('/events', (req, res) => {
    res.writeHead(200, {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
        'Access-Control-Allow-Origin': '*'
    });

    const interval = setInterval(() => {
        const fakePost = {
            id: postCounter++,
            title: `Фейковый пост #${postCounter}`,
            message: `Время: ${new Date().toLocaleString()}`
        };
        
        res.write(`data: ${JSON.stringify(fakePost)}\n\n`);
    }, 3000);

    req.on('close', () => {
        clearInterval(interval);
    });
});

app.listen(3000, () => {
    console.log('SSE сервер запущен на http://localhost:3000');
});
