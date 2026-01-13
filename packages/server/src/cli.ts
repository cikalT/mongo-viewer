#!/usr/bin/env node

import { spawn } from 'child_process';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { existsSync } from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Parse command line arguments
const args = process.argv.slice(2);
let port = 3001;

for (let i = 0; i < args.length; i++) {
  if (args[i] === '--port' || args[i] === '-p') {
    port = parseInt(args[i + 1]) || 3001;
    i++;
  }
  if (args[i] === '--help' || args[i] === '-h') {
    console.log(`
MongoDB Viewer - A web-based MongoDB management tool

Usage: mongo-viewer [options]

Options:
  -p, --port <port>  Port to run the server on (default: 3001)
  -h, --help         Show this help message

Examples:
  mongo-viewer
  mongo-viewer --port 8080
`);
    process.exit(0);
  }
}

// Set port environment variable
process.env.PORT = String(port);

// Import and start the server
async function main() {
  try {
    const { default: app } = await import('./app.js');
    const { connectionMiddleware } = await import('./middleware/connection.js');

    // Check for client build
    const clientBuildPath = join(__dirname, '..', 'public');
    const hasClientBuild = existsSync(clientBuildPath);

    if (hasClientBuild) {
      const express = await import('express');
      app.use(express.default.static(clientBuildPath));

      // Serve index.html for all non-API routes (SPA fallback)
      app.get('*', (req, res, next) => {
        if (req.path.startsWith('/api')) {
          return next();
        }
        res.sendFile(join(clientBuildPath, 'index.html'));
      });
    }

    // Apply connection middleware to API routes
    app.use('/api', connectionMiddleware);

    app.listen(port, () => {
      console.log(`
╔══════════════════════════════════════════════════════════╗
║                    MongoDB Viewer                        ║
╠══════════════════════════════════════════════════════════╣
║  Server running at: http://localhost:${String(port).padEnd(5)}               ║
║                                                          ║
║  Open your browser and enter your connection string      ║
║  to start exploring your MongoDB databases.              ║
╚══════════════════════════════════════════════════════════╝
`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

main();
