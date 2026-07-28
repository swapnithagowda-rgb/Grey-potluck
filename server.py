# ==========================================================================
# THE GREY CANTINA - CROSS-DEVICE REALTIME ORDER SERVER (PYTHON)
# Zero-Dependency Python Server for Mobile & Laptop Sync
# ==========================================================================

import http.server
import socketserver
import json
import os
import socket

PORT = 8080
DIRECTORY = os.path.dirname(os.path.abspath(__file__))

# Global in-memory orders store
active_orders = []

def get_local_ip():
    try:
        s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        s.connect(("8.8.8.8", 80))
        ip = s.getsockname()[0]
        s.close()
        return ip
    except Exception:
        return "127.0.0.1"

class CantinaRequestHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=DIRECTORY, **kwargs)

    def do_OPTIONS(self):
        self.send_response(204)
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type')
        self.end_headers()

    def do_GET(self):
        parsed_path = self.path.split('?')[0]
        
        if parsed_path == '/api/orders':
            self.send_response(200)
            self.send_header('Content-Type', 'application/json')
            self.send_header('Access-Control-Allow-Origin', '*')
            self.end_headers()
            self.wfile.write(json.dumps(active_orders).encode('utf-8'))
            return

        super().do_GET()

    def do_POST(self):
        parsed_path = self.path.split('?')[0]
        content_length = int(self.headers.get('Content-Length', 0))
        body = self.rfile.read(content_length).decode('utf-8') if content_length > 0 else '{}'

        try:
            data = json.loads(body)
        except Exception:
            data = {}

        if parsed_path == '/api/orders':
            if data:
                # Add order to front of list
                active_orders.insert(0, data)
            
            self.send_response(201)
            self.send_header('Content-Type', 'application/json')
            self.send_header('Access-Control-Allow-Origin', '*')
            self.end_headers()
            self.wfile.write(json.dumps({'success': True, 'order': data}).encode('utf-8'))
            return

        if parsed_path == '/api/orders/update':
            order_id = data.get('id')
            new_status = data.get('status')
            for order in active_orders:
                if order.get('id') == order_id:
                    order['status'] = new_status
                    break
            
            self.send_response(200)
            self.send_header('Content-Type', 'application/json')
            self.send_header('Access-Control-Allow-Origin', '*')
            self.end_headers()
            self.wfile.write(json.dumps({'success': True, 'orders': active_orders}).encode('utf-8'))
            return

        if parsed_path == '/api/orders/clear':
            active_orders.clear()
            self.send_response(200)
            self.send_header('Content-Type', 'application/json')
            self.send_header('Access-Control-Allow-Origin', '*')
            self.end_headers()
            self.wfile.write(json.dumps({'success': True}).encode('utf-8'))
            return

        self.send_response(404)
        self.end_headers()

if __name__ == '__main__':
    local_ip = get_local_ip()
    handler = CantinaRequestHandler
    
    with socketserver.TCPServer(("", PORT), handler) as httpd:
        print("\n=============================================================")
        print("   THE GREY CANTINA CROSS-DEVICE ORDER SERVER RUNNING")
        print("=============================================================")
        print(f"   Admin Control Tower (Laptop): http://localhost:{PORT}/admin.html")
        print(f"   Mobile Phone Menu (Network): http://{local_ip}:{PORT}/index.html")
        print(f"   API Endpoint:                http://{local_ip}:{PORT}/api/orders")
        print("=============================================================\n")
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print("\nServer stopped.")
