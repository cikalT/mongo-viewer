import { Router, Response } from 'express';
import { ObjectId, EJSON } from 'mongodb';
import { connectionMiddleware } from '../middleware/connection.js';
import { MongoRequest } from '../types/index.js';
import { parseQuery, serializeDocument, deserializeDocument } from '../utils/bson-helpers.js';

const router = Router();

router.get('/databases/:db/collections/:coll/documents', connectionMiddleware, async (req: MongoRequest, res: Response) => {
  try {
    const db = req.mongoClient!.db(req.params.db);
    const collection = db.collection(req.params.coll);
    const filter = parseQuery(req.query.filter as string);
    const projection = parseQuery(req.query.projection as string);
    const sort = parseQuery(req.query.sort as string);
    const skip = parseInt(req.query.skip as string) || 0;
    const limit = Math.min(parseInt(req.query.limit as string) || 20, 1000);

    const [documents, totalCount] = await Promise.all([
      collection.find(filter, { projection }).sort(sort).skip(skip).limit(limit).toArray(),
      collection.countDocuments(filter),
    ]);

    res.json({
      documents: documents.map(serializeDocument),
      totalCount,
      skip,
      limit,
      hasMore: skip + documents.length < totalCount,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to find documents';
    res.status(500).json({ message, status: 500 });
  }
});

router.post('/databases/:db/collections/:coll/count', connectionMiddleware, async (req: MongoRequest, res: Response) => {
  try {
    const db = req.mongoClient!.db(req.params.db);
    const collection = db.collection(req.params.coll);
    const filter = req.body.filter ? deserializeDocument(req.body.filter) : {};
    const count = await collection.countDocuments(filter);
    res.json({ count });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to count documents';
    res.status(500).json({ message, status: 500 });
  }
});

router.post('/databases/:db/collections/:coll/documents', connectionMiddleware, async (req: MongoRequest, res: Response) => {
  try {
    const db = req.mongoClient!.db(req.params.db);
    const collection = db.collection(req.params.coll);
    const { documents, document } = req.body;

    if (documents && Array.isArray(documents)) {
      const docs = documents.map(deserializeDocument);
      const result = await collection.insertMany(docs);
      res.json({
        success: true,
        insertedCount: result.insertedCount,
        insertedIds: Object.values(result.insertedIds).map(id => id.toString()),
      });
    } else if (document) {
      const doc = deserializeDocument(document);
      const result = await collection.insertOne(doc);
      res.json({ success: true, insertedId: result.insertedId.toString() });
    } else {
      res.status(400).json({ message: 'Document or documents array is required', status: 400 });
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to insert document';
    res.status(500).json({ message, status: 500 });
  }
});

router.put('/databases/:db/collections/:coll/documents/:id', connectionMiddleware, async (req: MongoRequest, res: Response) => {
  try {
    const db = req.mongoClient!.db(req.params.db);
    const collection = db.collection(req.params.coll);
    const { document, replace } = req.body;

    if (!document) {
      res.status(400).json({ message: 'Document is required', status: 400 });
      return;
    }

    const doc = deserializeDocument(document);
    const filter = { _id: new ObjectId(req.params.id) };

    let result;
    if (replace) {
      delete doc._id;
      result = await collection.replaceOne(filter, doc);
    } else {
      result = await collection.updateOne(filter, { $set: doc });
    }

    res.json({ success: true, matchedCount: result.matchedCount, modifiedCount: result.modifiedCount });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to update document';
    res.status(500).json({ message, status: 500 });
  }
});

router.delete('/databases/:db/collections/:coll/documents/:id', connectionMiddleware, async (req: MongoRequest, res: Response) => {
  try {
    const db = req.mongoClient!.db(req.params.db);
    const collection = db.collection(req.params.coll);
    const result = await collection.deleteOne({ _id: new ObjectId(req.params.id) });
    res.json({ success: true, deletedCount: result.deletedCount });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to delete document';
    res.status(500).json({ message, status: 500 });
  }
});

router.delete('/databases/:db/collections/:coll/documents', connectionMiddleware, async (req: MongoRequest, res: Response) => {
  try {
    const db = req.mongoClient!.db(req.params.db);
    const collection = db.collection(req.params.coll);
    const filter = parseQuery(req.query.filter as string);

    if (Object.keys(filter).length === 0) {
      res.status(400).json({ message: 'Filter is required for bulk delete', status: 400 });
      return;
    }

    const result = await collection.deleteMany(filter);
    res.json({ success: true, deletedCount: result.deletedCount });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to delete documents';
    res.status(500).json({ message, status: 500 });
  }
});

export default router;
