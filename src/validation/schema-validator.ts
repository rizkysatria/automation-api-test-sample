import Ajv, { ValidateFunction } from 'ajv';
import addFormats from 'ajv-formats';
import fs from 'fs';
import path from 'path';

/**
 * AJV-based JSON Schema validator.
 *
 * Compiles and caches schemas. `validate(schema, data)` returns { valid, errors }.
 * Schemas can be passed as an object or loaded from a file path under src/validation/schemas.
 */
export class SchemaValidator {
  private readonly ajv: Ajv;
  private readonly compileCache: Map<string, ValidateFunction> = new Map();

  constructor() {
    this.ajv = new Ajv({ allErrors: true, strict: false, verbose: true });
    addFormats(this.ajv);
  }

  /** Compile (cached) a schema object into a validate function. */
  compile(schema: any, schemaRef?: string): ValidateFunction {
    const key = schemaRef || JSON.stringify(schema);
    let validate = this.compileCache.get(key);
    if (!validate) {
      validate = this.ajv.compile(schema);
      this.compileCache.set(key, validate);
    }
    return validate;
  }

  /**
   * Validate data against a schema object or a schema file path.
   * Returns { valid, errors, schemaRef }.
   */
  validate(schemaOrPath: string | Record<string, any>, data: any): { valid: boolean; errors: any[]; schemaRef: string } {
    let schema: any;
    let schemaRef: string;
    if (typeof schemaOrPath === 'string') {
      schemaRef = schemaOrPath;
      schema = JSON.parse(fs.readFileSync(path.resolve(process.cwd(), schemaOrPath), 'utf8'));
    } else {
      schema = schemaOrPath;
      schemaRef = schema.$id || 'inline-schema';
    }
    const validate = this.compile(schema, schemaRef);
    const valid = validate(data);
    return { valid, errors: validate.errors ?? [], schemaRef };
  }

  /** Assert-style validation that throws a descriptive error when invalid. */
  assertValid(schemaOrPath: string | Record<string, any>, data: any, context?: string): void {
    const { valid, errors, schemaRef } = this.validate(schemaOrPath, data);
    if (!valid) {
      const err = new Error(
        `Schema validation failed${context ? ` (${context})` : ''} against ${schemaRef}:\n${JSON.stringify(errors, null, 2)}`
      );
      (err as any).validationErrors = errors;
      (err as any).schemaRef = schemaRef;
      throw err;
    }
  }
}

export const schemaValidator = new SchemaValidator();
