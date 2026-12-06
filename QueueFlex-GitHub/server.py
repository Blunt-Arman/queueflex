#!/usr/bin/env python3
"""
QueueFlex Local Development & Presentation Server
Serves the QueueFlex web application locally and opens it automatically in your default browser.
"""

import http.server
import socketserver
import webbrowser
import socket
import os
import sys

PORT = 3000
DIRECTORY = os.path.dirname(os.path.abspath(__file__))

def get_lan_ip():
    """Detect local Wi-Fi / LAN IP address for phone scanning."""
    try:
        s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        s.connect(("8.8.8.8", 80))
        ip = s.getsockname()[0]
        s.close()
        return ip
    except Exception:
        return "192.168.0.103"

class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=DIRECTORY, **kwargs)

    def end_headers(self):
        self.send_header('Cache-Control', 'no-cache, no-store, must-revalidate')
        self.send_header('Pragma', 'no-cache')
        self.send_header('Expires', '0')
        self.send_header('Access-Control-Allow-Origin', '*')
        super().end_headers()

def run():
    global PORT
    lan_ip = get_lan_ip()

    while PORT < 3050:
        try:
            with socketserver.TCPServer(("", PORT), Handler) as httpd:
                local_url = f"http://localhost:{PORT}"
                phone_url = f"http://{lan_ip}:{PORT}"

                print("\n" + "=" * 65)
                print("  QueueFlex -- Digital Flexible Queue Management System")
                print("=" * 65)
                print("  Status:      RUNNING")
                print(f"  Local URL:   {local_url}")
                print(f"  Network URL: {phone_url}  <-- Scan QR or open on phone!")
                print("  Multi-Tab:   BroadcastChannel enabled for live synchronization")
                print("=" * 65)
                print("  Press Ctrl+C to stop the server.\n")

                try:
                    webbrowser.open(local_url)
                except Exception:
                    pass

                httpd.serve_forever()
                break
        except OSError:
            PORT += 1

if __name__ == '__main__':
    try:
        run()
    except KeyboardInterrupt:
        print("\nQueueFlex server stopped. Goodbye!")
        sys.exit(0)
