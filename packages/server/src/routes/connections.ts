import { Router, Response } from 'express';
import { connectionPool } from '../services/connection-pool.js';
import { connectionMiddleware } from '../middleware/connection.js';
import { MongoRequest } from '../types/index.js';

const router = Router();

// Test connection and get server info
router.post('/connect', async (req: MongoRequest, res: Response) => {
  const connectionString = req.headers['x-connection-string'] as string;

  if (!connectionString) {
    res.status(400).json({
      message: 'Missing X-Connection-String header',
      status: 400,
    });
    return;
  }

  try {
    const client = await connectionPool.getConnection(connectionString);
    const admin = client.db().admin();
    const serverInfo = await admin.serverInfo();
    const buildInfo = await admin.command({ buildInfo: 1 });

    res.json({
      success: true,
      serverInfo: {
        version: serverInfo.version,
        gitVersion: serverInfo.gitVersion,
        modules: buildInfo.modules || [],
        platform: serverInfo.platform || process.platform,
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to connect';
    res.status(500).json({
      message,
      status: 500,
    });
  }
});

// Disconnect
router.delete('/disconnect', async (req: MongoRequest, res: Response) => {
  const connectionString = req.headers['x-connection-string'] as string;

  if (!connectionString) {
    res.status(400).json({
      message: 'Missing X-Connection-String header',
      status: 400,
    });
    return;
  }

  try {
    await connectionPool.closeConnection(connectionString);
    res.json({ success: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to disconnect';
    res.status(500).json({
      message,
      status: 500,
    });
  }
});

// Get server info (requires active connection)
router.get('/server-info', connectionMiddleware, async (req: MongoRequest, res: Response) => {
  try {
    const admin = req.mongoClient!.db().admin();
    const serverInfo = await admin.serverInfo();
    const serverStatus = await admin.serverStatus();

    res.json({
      version: serverInfo.version,
      uptime: serverStatus.uptime,
      connections: serverStatus.connections,
      opcounters: serverStatus.opcounters,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to get server info';
    res.status(500).json({
      message,
      status: 500,
    });
  }
});

export default router;
