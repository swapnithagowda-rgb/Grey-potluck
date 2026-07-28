/* ==========================================================================
   THE GREY CANTINA - CROSS-DEVICE REALTIME ORDER SERVER
   Zero-Dependency Node.js Server for Cross-Device Ordering
   ========================================================================== */

const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');

const PORT = process.env.PORT || 8080;
const PUBLIC_DIR = __dirname;

// In-memory orders store
let activeOrders = [];

// Helper: Get local IP address for phone QR codes
function getLocalIpAddress() {
    const interfaces = os.networkInterfaces();
    for (const devName in interfaces) {
        const iface = interfaces[devName];
        for (let i = 0; i < iface.length; i++) {
            const alias = iface[i];
            if (alias.family === 'IPv4' && !alias.internal) {
                return alias.address;
            }
        }
    }
    return 'localhost';
}

// SSE (Server-Sent Events) clients list for real-time admin dispatch
let sseClients = [];

function broadcastOrderToAdmins(eventData) {
    sseClients.forEach(res => {
        res.write(`data: ${JSON.stringify(eventData)}\n\n`);
    });
}

// MIME types for static files
const MIME_TYPES = {
    '.html': 'text/html',
    '.css': 'text/css',
    '.js': 'application/javascript',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.svg': 'image/svg+xml',
    '.json': 'application/json',
    '.ico': 'image/x-icon'
};

const server = http.createServer((req, res) => {
    // Enable CORS for cross-device requests
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS, PUT, DELETE');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    if (req.method === 'OPTIONS') {
        res.writeHead(204);
        res.end();
        return;
    }

    const parsedUrl = new URL(req.url, `http://${req.headers.host}`);
    const pathname = parsedUrl.pathname;

    // API ENDPOINTS
    if (pathname === '/api/orders' && req.method === 'GET') {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(activeOrders));
        return;
    }

    if (pathname === '/api/orders' && req.method === 'POST') {
        let body = '';
        req.on('data', chunk => { body += chunk.toString(); });
        req.on('end', () => {
            try {
                const newOrder = JSON.parse(body);
                activeOrders.unshift(newOrder);
                // Broadcast to connected admin dashboards
                broadcastOrderToAdmins({ type: 'NEW_ORDER', order: newOrder });
                
                res.writeHead(201, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ success: true, order: newOrder }));
            } catch (err) {
                res.writeHead(400, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ success: false, error: 'Invalid JSON payload' }));
            }
        });
        return;
    }

    if (pathname === '/api/orders/update' && req.method === 'POST') {
        let body = '';
        req.on('data', chunk => { body += chunk.toString(); });
        req.on('end', () => {
            try {
                const { id, status } = JSON.parse(body);
                const order = activeOrders.find(o => o.id === id);
                if (order) {
                    order.status = status;
                    broadcastOrderToAdmins({ type: 'STATUS_UPDATE', id, status });
                }
                res.writeHead(200, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ success: true, orders: activeOrders }));
            } catch (err) {
                res.writeHead(400, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ success: false }));
            }
        });
        return;
    }

    if (pathname === '/api/orders/clear' && req.method === 'POST') {
        activeOrders = [];
        broadcastOrderToAdmins({ type: 'CLEAR_ORDERS' });
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ success: true }));
        return;
    }

    // SSE Stream endpoint for Admin Dashboard
    if (pathname === '/api/orders/stream' && req.method === 'GET') {
        res.writeHead(200, {
            'Content-Type': 'text/event-stream',
            'Cache-Control': 'no-cache',
            'Connection': 'keep-alive'
        });
        sseClients.push(res);
        req.on('close', () => {
            sseClients = sseClients.filter(c => c !== res);
        });
        return;
    }

    // STATIC FILE SERVER
    let filePath = path.join(PUBLIC_DIR, pathname === '/' ? 'index.html' : pathname);
    const extname = String(path.extname(filePath)).toLowerCase();
    const contentType = MIME_TYPES[extname] || 'application/octet-stream';

    fs.readFile(filePath, (error, content) => {
        if (error) {
            if (error.code === 'ENOENT') {
                res.writeHead(404, { 'Content-Type': 'text/html' });
                res.end('<h1>404 Not Found</h1>', 'utf-8');
            } else {
                res.writeHead(500);
                res.end(`Server Error: ${error.code}`, 'utf-8');
            }
        } else {
            res.writeHead(200, { 'Content-Type': contentType });
            res.end(content, 'utf-8');
        }
    });
});

const localIp = getLocalIpAddress();

server.listen(PORT, () => {
    console.log('\n=============================================================');
    console.log('  ✈️  THE GREY CANTINA REAL-TIME ORDER SERVER STARTED');
    console.log('=============================================================');
    console.log(`  💻 Admin Dashboard (Laptop): http://localhost:${PORT}/admin.html`);
    console.log(`  📱 Mobile Phone Menu (Network): http://${localIp}:${PORT}/index.html`);
    console.log(`  📡 API Orders Endpoint:       http://${localIp}:${PORT}/api/orders`);
    console.log('=============================================================\n');
});
