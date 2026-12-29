# RackLedger — Data Center Inventory (portfolio edition)
A lightweight, runnable **independent portfolio demonstration** inspired by data center asset inventory workflows. The original deployed system is not included. All records and rack layouts in this demo are invented; no customer, employer, equipment inventory, credentials, internal hostnames, or original organization code are included.

## Run locally
Requires a current browser; no package installation or server backend.
```bash
python3 -m http.server 8000
```
Open <http://localhost:8000>. Or serve the files using any static site host. The UI stores edits in the browser's local storage; clear site data to restore the fictional starter inventory.

## Capabilities
- Search and filter asset records by name, ID, category or lifecycle status.
- Add/edit hardware and tape assets; duplicate IDs are rejected case-insensitively.
- Enforce category-appropriate statuses and prevent overlapping rack unit assignments.
- Explore two fictional rack elevations, capacity and hardware status.
- View dashboard totals and download the filtered register as CSV.
- No network calls, real data or external services.

## Architecture & testing
The front-end is HTML/CSS and ordinary JavaScript. Pure data functions in `model.js` are shared by the UI and Node.js tests.
```bash
node test.js
```
Tests validate filtering, lifecycle states, metrics, rack capacity and overlap, duplicate IDs, editing, and CSV formula-injection prevention.

## Security boundary
This is deliberately a browser-local demo with synthetic data. It does **not** implement multi-user authentication, server authorization, audit logging, storage replication, backup, live infrastructure telemetry or production controls. Do not enter real operational data. A production service would require a server database, authenticated operations with role-based access, durable logging and integration security.

## Portfolio context
AI-assisted development demonstration of inventory and lifecycle workflow design, validation, visualization, testing, and export. The demo is separate from Hasan Hamid's original workplace inventory software and is intended to illustrate the general problem-solving approach rather than disclose internal implementation.
