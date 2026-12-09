# Pixel Quest — phone-controlled platformer

## Requirements
- Node.js 18 or newer
- Laptop and phone connected to the same Wi-Fi network

## Run it
1. Unzip the project and open a terminal in the `remote-platformer` folder.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the server:
   ```bash
   npm start
   ```
4. On the laptop, open `http://localhost:3000`.
5. Find the laptop's local IPv4 address:
   - Windows: run `ipconfig` and look for **IPv4 Address** under the active Wi-Fi adapter.
   - macOS: System Settings → Wi-Fi → Details, or run `ipconfig getifaddr en0`.
   - Linux: run `hostname -I`.
6. On your phone, open `http://LAPTOP-IP:3000/controller` (replace `LAPTOP-IP` with the address from step 5).

## Notes
- Both devices must be on the same Wi-Fi network.
- Allow Node.js through the laptop firewall on **Private networks** if prompted.
- Do not use `localhost` on the phone; use the laptop's local IP address.
- Laptop keyboard also works: Left/Right arrows or A/D to move, Space/Up to jump, R to restart.
- The ACTION button is wired and sends input; it is ready for adding a game action later.
- This is intended for a trusted home/local network, not public internet exposure.
