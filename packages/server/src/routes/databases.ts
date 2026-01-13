import { Router, Response } from 'express';
import { connectionMiddleware } from '../middleware/connection.js';
import { MongoRequest } from '../types/index.js';

const router = Router();

router.get('/databases', connectionMiddleware, async (req: MongoRequest, res: Response) => {
  try {
    const admin = req.mongoClient!.db().admin();
    const result = await admin.listDatabases();
    const databases = result.databases.map(db => ({
      name: db.name,
      sizeOnDisk: db.sizeOnDisk,
      empty: db.empty,
    }));
    res.json({ databases, totalSize: result.totalSize });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to list databases';
    res.status(500).json({ message, status: 500 });
  }
});

router.get('/databases/:name/stats', connectionMiddleware, async (req: MongoRequest, res: Response) => {
  try {
    const db = req.mongoClient!.db(req.params.name);
    const stats = await db.stats();
    res.json({
      db: stats.db,
      collections: stats.collections,
      views: stats.views,
      objects: stats.objects,
      avgObjSize: stats.avgObjSize,
      dataSize: stats.dataSize,
      storageSize: stats.storageSize,
      indexes: stats.indexes,
      indexSize: stats.indexSize,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to get database stats';
    res.status(500).json({ message, status: 500 });
  }
});

router.post('/databases', connectionMiddleware, async (req: MongoRequest, res: Response) => {
  const { name, collectionName = '_init' } = req.body;
  if (!name) {
    res.status(400).json({ message: 'Database name is required', status: 400 });
    return;
  }
  try {
    const db = req.mongoClient!.db(name);
    await db.createCollection(collectionName);
    res.json({ success: true, name });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to create database';
    res.status(500).json({ message, status: 500 });
  }
});

router.delete('/databases/:name', connectionMiddleware, async (req: MongoRequest, res: Response) => {
  try {
    const db = req.mongoClient!.db(req.params.name);
    await db.dropDatabase();
    res.json({ success: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to drop database';
    res.status(500).json({ message, status: 500 });
  }
});

export default router;
