import { Router } from 'express';
import { EJSON } from 'bson';

const router = Router();

// Export documents as JSON
router.get('/databases/:database/collections/:collection/export', async (req, res, next) => {
  try {
    const { database, collection } = req.params;
    const format = (req.query.format as string) || 'json';
    const filterStr = req.query.filter as string;

    const db = req.mongoClient!.db(database);
    const coll = db.collection(collection);

    let filter = {};
    if (filterStr) {
      try {
        filter = EJSON.parse(filterStr);
      } catch {
        return res.status(400).json({ error: 'Invalid filter JSON' });
      }
    }

    const documents = await coll.find(filter).toArray();

    if (format === 'csv') {
      // Convert to CSV
      if (documents.length === 0) {
        res.setHeader('Content-Type', 'text/csv');
        res.setHeader('Content-Disposition', `attachment; filename="${collection}.csv"`);
        return res.send('');
      }

      // Get all unique keys
      const keysSet = new Set<string>();
      documents.forEach((doc) => {
        Object.keys(doc).forEach((key) => keysSet.add(key));
      });
      const keys = Array.from(keysSet);

      // Create CSV header
      const header = keys
        .map((key) => `"${key.replace(/"/g, '""')}"`)
        .join(',');

      // Create CSV rows
      const rows = documents.map((doc) => {
        return keys
          .map((key) => {
            const value = doc[key];
            if (value === undefined || value === null) return '';
            if (typeof value === 'object') {
              return `"${JSON.stringify(value).replace(/"/g, '""')}"`;
            }
            if (typeof value === 'string') {
              return `"${value.replace(/"/g, '""')}"`;
            }
            return String(value);
          })
          .join(',');
      });

      const csv = [header, ...rows].join('\n');

      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename="${collection}.csv"`);
      res.send(csv);
    } else {
      // JSON format (EJSON)
      const serialized = EJSON.serialize(documents);
      res.setHeader('Content-Type', 'application/json');
      res.setHeader('Content-Disposition', `attachment; filename="${collection}.json"`);
      res.send(JSON.stringify(serialized, null, 2));
    }
  } catch (error) {
    next(error);
  }
});

// Import documents from JSON
router.post('/databases/:database/collections/:collection/import', async (req, res, next) => {
  try {
    const { database, collection } = req.params;
    const { documents: documentsStr, format } = req.body;

    if (!documentsStr) {
      return res.status(400).json({ error: 'Documents are required' });
    }

    const db = req.mongoClient!.db(database);
    const coll = db.collection(collection);

    let documents: any[];

    if (format === 'csv') {
      // Parse CSV
      const lines = documentsStr.split('\n').filter((l: string) => l.trim());
      if (lines.length < 2) {
        return res.status(400).json({ error: 'CSV must have header and at least one row' });
      }

      // Parse header
      const headers = parseCSVLine(lines[0]);
      documents = [];

      for (let i = 1; i < lines.length; i++) {
        const values = parseCSVLine(lines[i]);
        const doc: Record<string, any> = {};
        headers.forEach((header, idx) => {
          const value = values[idx];
          if (value !== undefined && value !== '') {
            // Try to parse JSON for complex values
            try {
              doc[header] = JSON.parse(value);
            } catch {
              doc[header] = value;
            }
          }
        });
        if (Object.keys(doc).length > 0) {
          documents.push(doc);
        }
      }
    } else {
      // Parse JSON (EJSON)
      try {
        const parsed = JSON.parse(documentsStr);
        documents = Array.isArray(parsed)
          ? parsed.map((doc) => EJSON.deserialize(doc))
          : [EJSON.deserialize(parsed)];
      } catch {
        return res.status(400).json({ error: 'Invalid JSON' });
      }
    }

    if (documents.length === 0) {
      return res.status(400).json({ error: 'No documents to import' });
    }

    // Remove _id from documents if they exist (let MongoDB generate new ones)
    const cleanedDocs = documents.map((doc) => {
      const { _id, ...rest } = doc;
      return rest;
    });

    const result = await coll.insertMany(cleanedDocs);

    res.json({
      message: 'Import successful',
      insertedCount: result.insertedCount,
    });
  } catch (error) {
    next(error);
  }
});

function parseCSVLine(line: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    const nextChar = line[i + 1];

    if (inQuotes) {
      if (char === '"' && nextChar === '"') {
        current += '"';
        i++;
      } else if (char === '"') {
        inQuotes = false;
      } else {
        current += char;
      }
    } else {
      if (char === '"') {
        inQuotes = true;
      } else if (char === ',') {
        result.push(current);
        current = '';
      } else {
        current += char;
      }
    }
  }

  result.push(current);
  return result;
}

export default router;
