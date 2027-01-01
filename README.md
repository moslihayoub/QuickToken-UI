# QuickToken UI

Visualize, select and convert design tokens into usable formats.

- Import a Figma Variables export (JSON) or a CSV with `Name` and `Value` columns (button or drag and drop).
- Switch between modes (light, dark...), search and filter.
- Export the selection as JSON, CSV or CSS variables.

Everything runs in the browser: no file is sent to a server.

## Run locally

Requires Node.js.

```bash
npm ci
npm run dev        # http://localhost:3001
npm run lint
npm run typecheck
npm test
npm run build
```
