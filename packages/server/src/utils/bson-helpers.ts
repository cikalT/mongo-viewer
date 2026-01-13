import { ObjectId } from 'mongodb';
import { EJSON } from 'bson';

export function parseQuery(queryString: string | undefined): Record<string, any> {
  if (!queryString) return {};
  try {
    return EJSON.parse(queryString);
  } catch {
    return {};
  }
}

export function serializeDocument(doc: any): any {
  return EJSON.serialize(doc);
}

export function deserializeDocument(doc: any): any {
  return EJSON.deserialize(doc);
}

export function parseObjectId(id: string): ObjectId {
  return new ObjectId(id);
}
