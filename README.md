# SLAP CHAOS — fresh starter

This is an early browser-based multiplayer prototype using Node.js, Express, and Socket.IO.

## What works
- Create a private room with a six-character code.
- Join a room from another browser/device using the code.
- Up to 12 players per room.
- Basic arena movement.
- Slap the nearest player and earn a simple slap score.
- Browser controls designed to be usable on desktop and touchscreens.

## What is not built yet
This is not a finished or publicly hosted game. It does not yet include player accounts, saved progress, advanced controller support, abilities, bosses, round timers, a shop, owner/admin powers, or robust anti-cheat/moderation.

## Run it on a computer
1. Install Node.js (version 18 or newer).
2. Extract this ZIP.
3. Open a terminal in the extracted `slap-chaos` folder.
4. Run `npm install`.
5. Run `npm start`.
6. Open `http://localhost:3000` in a browser.

To let friends join from outside your home network, deploy the project to a host that supports persistent Node.js processes and WebSockets. Do not expose admin powers or private credentials in browser code.

## Xbox and iPhone
The game is a website, so players can open its hosted URL in a browser. The current controls are basic; test the exact browser/controller behavior on your devices before inviting a large group.
