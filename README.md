# Together — Grow, Achieve & Play

A React + Vite personal planner prototype with tasks, calendar, reminders, a private local period tracker, countdowns, history, friends and a Play Zone.

## Run locally

1. Install Node.js (Node 20.19+ or 22.12+ recommended).
2. Open this folder in VS Code.
3. Run `npm install`.
4. Run `npm run dev`.
5. Open the local URL printed by Vite (normally `http://localhost:5173`).

## Play Zone

- **Treasure Hunt:** explore a 4×4 map and find all three gems. Includes solo and same-device two-player turn-taking.
- **Bubble Shooter:** choose a colour and shoot into a column to clear groups of three or more. Includes solo and same-device two-player scoring.
- **Escape Room:** solve three riddles before the three-minute timer ends. Friends can cooperate by passing the device.
- **Tic-Tac-Toe:** play against a simple computer opponent or in same-device two-player mode.

Each game has an expandable How to Play guide. Online multiplayer across separate devices is not implemented yet; that requires authenticated game rooms and real-time backend communication.

## Reminders

Browser notifications can be enabled from the Reminders page. While the app is open, it checks reminders periodically and can show a browser notification if permission is granted. Notifications are not guaranteed when the browser is closed or the device is asleep. Reliable background push notifications require a service worker and a backend push service.

## Data and privacy notes

This is still a browser-local prototype. Tasks, reminders, events and period logs are stored in localStorage. The period tracker is kept under a separate localStorage key and is not displayed in Friends or games, but localStorage is not encrypted and is not a security boundary. Do not use this prototype on a shared device for sensitive cycle information. The planned Spring Boot backend must enforce per-user authorization before any account sync or friend-sharing features are enabled.

## Current scope

The interface is English-only. Existing planner areas are retained. The Play Zone contains only the four games listed above.
