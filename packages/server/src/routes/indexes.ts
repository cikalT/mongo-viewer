import { Router } from 'express';
import { z } from 'zod';

const router = Router();

const CreateIndexSchema = z.object({
  keys: z.record(z.union([z.number(), z.string()])),
  options: z
    .object({
      name: z.string().optional(),
      unique: z.boolean().optional(),
      sparse: z.boolean().optional(),
      background: z.boolean().optional(),
      expireAfterSeconds: z.number().optional(),
    })
    .optional(),
});

// List indexes
router.get('/databases/:database/collections/:collection/indexes', async (req, res, next) => {
  try {
    const { database, collection } = req.params;
    const db = req.mongoClient!.db(database);
    const coll = db.collection(collection);

    const indexes = await coll.indexes();
    res.json({ indexes });
  } catch (error) {
    next(error);
  }
});

// Create index
router.post('/databases/:database/collections/:collection/indexes', async (req, res, next) => {
  try {
    const { database, collection } = req.params;
    const { keys, options } = CreateIndexSchema.parse(req.body);

    const db = req.mongoClient!.db(database);
    const coll = db.collection(collection);

    const indexName = await coll.createIndex(keys, options || {});
    res.status(201).json({ name: indexName, message: 'Index created successfully' });
  } catch (error) {
    next(error);
  }
});

// Drop index
router.delete('/databases/:database/collections/:collection/indexes/:indexName', async (req, res, next) => {
  try {
    const { database, collection, indexName } = req.params;

    if (indexName === '_id_') {
      return res.status(400).json({ error: 'Cannot drop the _id index' });
    }

    const db = req.mongoClient!.db(database);
    const coll = db.collection(collection);

    await coll.dropIndex(indexName);
    res.json({ message: 'Index dropped successfully' });
  } catch (error) {
    next(error);
  }
});

export default router;
