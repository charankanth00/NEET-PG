"""Choose a currently free local Vite port; display it for the launcher."""
import socket

for port in range(5173, 5184):
    try:
        with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as probe:
            probe.bind(("127.0.0.1", port))
        print(port)
        break
    except OSError:
        continue
else:
    raise SystemExit("No free Vite port between 5173 and 5183")
