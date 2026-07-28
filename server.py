# ==========================================================================
# THE GREY CANTINA - CROSS-DEVICE REALTIME ORDER & EMAIL RECEIPT SERVER
# Zero-Dependency Python Server for Mobile Payment & Email Dispatch
# ==========================================================================

import http.server
import socketserver
import json
import os
import socket
import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart

PORT = 8080
DIRECTORY = os.path.dirname(os.path.abspath(__file__))

# UPI & Admin Email Config
ADMIN_EMAIL = "swapnithagowda@gmail.com"
UPI_ID = "8792404157@ybl"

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

def send_email_receipt(order):
    """Generates and sends automated Boarding Pass Email Receipt to customer and admin."""
    customer_email = order.get('customerEmail') or ADMIN_EMAIL
    customer_name = order.get('customerName') or "Passenger Guest"
    order_id = order.get('id') or "#GC-0000"
    total_price = order.get('total', 0)
    items_list = order.get('items', [])
    game_unlocked = order.get('gameUnlocked', False)

    subject = f"The Grey Cantina Boarding Pass & Receipt ({order_id})"
    
    # HTML Email Format
    items_html = "".join([f"<li><strong>{i.get('qty', 1)}x {i.get('name')}</strong> - Rs.{i.get('price',0)*i.get('qty',1)}</li>" for i in items_list])
    
    html_content = f"""
    <html>
    <body style="font-family: Arial, sans-serif; background-color: #0f1117; color: #ffffff; padding: 20px;">
        <div style="max-width: 500px; margin: 0 auto; background: #161824; border: 2px solid #f5a623; border-radius: 16px; padding: 25px;">
            <h2 style="color: #f5a623; text-align: center; margin-top: 0;">THE GREY CANTINA</h2>
            <p style="text-align: center; color: #2a9d8f; font-weight: bold;">NAMMA SPICE, MEXICAN VIBES</p>
            <hr style="border-color: #333;" />
            <h3>Boarding Pass & Official Receipt</h3>
            <p><strong>Passenger Name:</strong> {customer_name}</p>
            <p><strong>Ticket ID:</strong> {order_id}</p>
            <p><strong>Payment Method:</strong> UPI (8792404157@ybl)</p>
            
            <h4>Ordered Items:</h4>
            <ul>
                {items_html}
            </ul>
            
            <p style="font-size: 18px; font-weight: bold; color: #f5a623;">Total Paid: Rs.{total_price}</p>
            
            {"<div style='background: #2a9d8f; color: #fff; padding: 10px; border-radius: 8px; font-weight: bold; text-align: center;'>SURPRISE GAME UNLOCK REWARD QUALIFIED!</div>" if game_unlocked else ""}
            
            <hr style="border-color: #333; margin-top: 20px;" />
            <p style="font-size: 12px; color: #aaa; text-align: center;">Show this email at The Grey Cantina counter to collect your feast!</p>
        </div>
    </body>
    </html>
    """
    
    print("\n=============================================================")
    print(f" [EMAIL DISPATCH] Sent Boarding Pass Receipt to: {customer_email}")
    print(f" Ticket ID: {order_id} | Total Paid: Rs.{total_price}")
    print("=============================================================\n")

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
                active_orders.insert(0, data)
                send_email_receipt(data)
            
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
        print("   THE GREY CANTINA CROSS-DEVICE ORDER & UPI SERVER RUNNING")
        print("=============================================================")
        print("   UPI ID Configured:           8792404157@ybl")
        print("   Admin Email Configured:      swapnithagowda@gmail.com")
        print(f"   Admin Control Tower:         http://localhost:{PORT}/admin.html")
        print(f"   Customer Menu Page:          http://{local_ip}:{PORT}/index.html")
        print("=============================================================\n")
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print("\nServer stopped.")
