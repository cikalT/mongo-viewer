import { Router, Response } from 'express';
import { connectionMiddleware } from '../middleware/connection.js';
import { MongoRequest } from '../types/index.js';

const router = Router();

router.get('/databases/:db/collections', connectionMiddleware, async (req: MongoRequest, res: Response) => {
  try {
    const db = req.mongoClient!.db(req.params.db);
    const collections = await db.listCollections().toArray();
    const collectionsWithStats = await Promise.all(
      collections.map(async (col) => {
        try {
          const stats = await db.collection(col.name).stats();
          return {
            name: col.name,
            type: col.type,
            options: col.options,
            documentCount: stats.count,
            size: stats.size,
            avgDocumentSize: stats.avgObjSize,
            storageSize: stats.storageSize,
            indexes: stats.nindexes,
          };
        } catch {
          return { name: col.name, type: col.type, options: col.options };
        }
      })
    );
    res.json({ collections: collectionsWithStats });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to list collections';
    res.status(500).json({ message, status: 500 });
  }
});

router.get('/databases/:db/collections/:name/stats', connectionMiddleware, async (req: MongoRequest, res: Response) => {
  try {
    const db = req.mongoClient!.db(req.params.db);
    const stats = await db.collection(req.params.name).stats();
    res.json({
      ns: stats.ns,
      count: stats.count,
      size: stats.size,
      avgObjSize: stats.avgObjSize,
      storageSize: stats.storageSize,
      nindexes: stats.nindexes,
      totalIndexSize: stats.totalIndexSize,
      indexSizes: stats.indexSizes,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to get collection stats';
    res.status(500).json({ message, status: 500 });
  }
});

router.post('/databases/:db/collections', connectionMiddleware, async (req: MongoRequest, res: Response) => {
  const { name, options } = req.body;
  if (!name) {
    res.status(400).json({ message: 'Collection name is required', status: 400 });
    return;
  }
  try {
    const db = req.mongoClient!.db(req.params.db);
    await db.createCollection(name, options || {});
    res.json({ success: true, name });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to create collection';
    res.status(500).json({ message, status: 500 });
  }
});

router.delete('/databases/:db/collections/:name', connectionMiddleware, async (req: MongoRequest, res: Response) => {
  try {
    const db = req.mongoClient!.db(req.params.db);
    await db.collection(req.params.name).drop();
    res.json({ success: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to drop collection';
    res.status(500).json({ message, status: 500 });
  }
});

router.patch('/databases/:db/collections/:name', connectionMiddleware, async (req: MongoRequest, res: Response) => {
  const { newName } = req.body;
  if (!newName) {
    res.status(400).json({ message: 'New collection name is required', status: 400 });
    return;
  }
  try {
    const db = req.mongoClient!.db(req.params.db);
    await db.collection(req.params.name).rename(newName);
    res.json({ success: true, newName });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to rename collection';
    res.status(500).json({ message, status: 500 });
  }
});

export default router;
