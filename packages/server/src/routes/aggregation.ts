import { Router } from 'express';
import { z } from 'zod';
import { EJSON } from 'bson';

const router = Router();

const AggregateSchema = z.object({
  pipeline: z.string(),
  options: z
    .object({
      allowDiskUse: z.boolean().optional(),
      maxTimeMS: z.number().optional(),
    })
    .optional(),
});

// Execute aggregation pipeline
router.post('/databases/:database/collections/:collection/aggregate', async (req, res, next) => {
  try {
    const { database, collection } = req.params;
    const { pipeline: pipelineStr, options } = AggregateSchema.parse(req.body);

    let pipeline: object[];
    try {
      pipeline = EJSON.parse(pipelineStr);
      if (!Array.isArray(pipeline)) {
        return res.status(400).json({ error: 'Pipeline must be an array' });
      }
    } catch {
      return res.status(400).json({ error: 'Invalid pipeline JSON' });
    }

    const db = req.mongoClient!.db(database);
    const coll = db.collection(collection);

    const cursor = coll.aggregate(pipeline, {
      allowDiskUse: options?.allowDiskUse,
      maxTimeMS: options?.maxTimeMS || 60000,
    });

    const results = await cursor.toArray();
    const serializedResults = EJSON.serialize(results);

    res.json({
      results: serializedResults,
      count: results.length,
    });
  } catch (error) {
    next(error);
  }
});

// Explain aggregation pipeline
router.post('/databases/:database/collections/:collection/aggregate/explain', async (req, res, next) => {
  try {
    const { database, collection } = req.params;
    const { pipeline: pipelineStr } = AggregateSchema.parse(req.body);

    let pipeline: object[];
    try {
      pipeline = EJSON.parse(pipelineStr);
      if (!Array.isArray(pipeline)) {
        return res.status(400).json({ error: 'Pipeline must be an array' });
      }
    } catch {
      return res.status(400).json({ error: 'Invalid pipeline JSON' });
    }

    const db = req.mongoClient!.db(database);
    const coll = db.collection(collection);

    const explanation = await coll.aggregate(pipeline).explain('executionStats');

    res.json({ explanation });
  } catch (error) {
    next(error);
  }
});

export default router;
