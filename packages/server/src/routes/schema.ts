import { Router } from 'express';

const router = Router();

interface FieldInfo {
  types: Map<string, number>;
  count: number;
  hasNull: boolean;
  sample?: any;
  nestedFields?: Map<string, FieldInfo>;
}

function getTypeName(value: any): string {
  if (value === null) return 'null';
  if (value === undefined) return 'undefined';
  if (Array.isArray(value)) return 'array';
  if (value instanceof Date) return 'date';
  if (value._bsontype === 'ObjectID' || value._bsontype === 'ObjectId') return 'ObjectId';
  if (value._bsontype === 'Decimal128') return 'Decimal128';
  if (value._bsontype === 'Binary') return 'Binary';
  if (value._bsontype === 'Timestamp') return 'Timestamp';
  if (typeof value === 'object' && value.$oid) return 'ObjectId';
  if (typeof value === 'object' && value.$date) return 'Date';
  if (typeof value === 'object' && value.$numberDecimal) return 'Decimal128';
  return typeof value;
}

function analyzeValue(value: any, fieldInfo: FieldInfo) {
  const typeName = getTypeName(value);

  if (value === null) {
    fieldInfo.hasNull = true;
  }

  fieldInfo.types.set(typeName, (fieldInfo.types.get(typeName) || 0) + 1);

  if (fieldInfo.sample === undefined && value !== null && value !== undefined) {
    fieldInfo.sample = value;
  }

  if (typeName === 'object' && value !== null) {
    if (!fieldInfo.nestedFields) {
      fieldInfo.nestedFields = new Map();
    }
    for (const [key, val] of Object.entries(value)) {
      if (!fieldInfo.nestedFields.has(key)) {
        fieldInfo.nestedFields.set(key, {
          types: new Map(),
          count: 0,
          hasNull: false,
        });
      }
      const nestedField = fieldInfo.nestedFields.get(key)!;
      nestedField.count++;
      analyzeValue(val, nestedField);
    }
  }

  if (typeName === 'array' && Array.isArray(value) && value.length > 0) {
    const arrayItemTypes = new Map<string, number>();
    for (const item of value) {
      const itemType = getTypeName(item);
      arrayItemTypes.set(itemType, (arrayItemTypes.get(itemType) || 0) + 1);
    }
    fieldInfo.types.set(`array<${Array.from(arrayItemTypes.keys()).join('|')}>`, 1);
  }
}

function serializeFieldInfo(fieldInfo: FieldInfo): any {
  const result: any = {
    types: Object.fromEntries(fieldInfo.types),
    count: fieldInfo.count,
    hasNull: fieldInfo.hasNull,
  };

  if (fieldInfo.sample !== undefined) {
    try {
      result.sample = JSON.parse(JSON.stringify(fieldInfo.sample));
    } catch {
      result.sample = String(fieldInfo.sample);
    }
  }

  if (fieldInfo.nestedFields) {
    result.nestedFields = {};
    for (const [key, nested] of fieldInfo.nestedFields) {
      result.nestedFields[key] = serializeFieldInfo(nested);
    }
  }

  return result;
}

// Analyze collection schema
router.get('/databases/:database/collections/:collection/schema', async (req, res, next) => {
  try {
    const { database, collection } = req.params;
    const sampleSize = Math.min(parseInt(req.query.sampleSize as string) || 100, 1000);

    const db = req.mongoClient!.db(database);
    const coll = db.collection(collection);

    // Sample documents
    const documents = await coll.aggregate([{ $sample: { size: sampleSize } }]).toArray();

    if (documents.length === 0) {
      return res.json({
        fields: {},
        documentCount: 0,
        sampleSize: 0,
      });
    }

    // Analyze fields
    const fields = new Map<string, FieldInfo>();

    for (const doc of documents) {
      for (const [key, value] of Object.entries(doc)) {
        if (!fields.has(key)) {
          fields.set(key, {
            types: new Map(),
            count: 0,
            hasNull: false,
          });
        }
        const fieldInfo = fields.get(key)!;
        fieldInfo.count++;
        analyzeValue(value, fieldInfo);
      }
    }

    // Calculate totals
    const totalCount = await coll.countDocuments();

    // Serialize for JSON response
    const serializedFields: Record<string, any> = {};
    for (const [key, info] of fields) {
      serializedFields[key] = serializeFieldInfo(info);
    }

    res.json({
      fields: serializedFields,
      documentCount: totalCount,
      sampleSize: documents.length,
    });
  } catch (error) {
    next(error);
  }
});

export default router;
