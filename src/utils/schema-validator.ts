import Ajv, { type ValidateFunction } from 'ajv';
import swaggerSpec from '../../swagger.json' with { type: 'json' };

export class SchemaValidator {
  private ajv: Ajv;
  private schemaCache: Map<string, ValidateFunction> = new Map();

  constructor() {
    this.ajv = new Ajv({ 
      strict: false,
      allErrors: true,
      verbose: true,
    });
    
    // 注册 Swagger definitions 为 schemas
    if (swaggerSpec.definitions) {
      Object.entries(swaggerSpec.definitions).forEach(([name, schema]) => {
        this.ajv.addSchema(schema, `#/definitions/${name}`);
      });
    }
  }

  validateResponse(endpoint: string, method: string, statusCode: number | string, response: any): void {
    const pathSpec = (swaggerSpec.paths as any)[endpoint];
    if (!pathSpec) {
      console.warn(`No path spec found for endpoint: ${endpoint}`);
      return;
    }

    const methodSpec = pathSpec[method.toLowerCase()];
    if (!methodSpec) {
      console.warn(`No method spec found for ${method} ${endpoint}`);
      return;
    }

    const responseSpec = methodSpec.responses[String(statusCode)];
    if (!responseSpec) {
      console.warn(`No response spec found for ${statusCode} on ${method} ${endpoint}`);
      return;
    }

    if (responseSpec.schema) {
      this.validateAgainstSchema(responseSpec.schema, response, `Response validation for ${method} ${endpoint}`);
    }
  }

  validateRequest(endpoint: string, method: string, body: any): void {
    const pathSpec = (swaggerSpec.paths as any)[endpoint];
    if (!pathSpec) {
      console.warn(`No path spec found for endpoint: ${endpoint}`);
      return;
    }

    const methodSpec = pathSpec[method.toLowerCase()];
    if (!methodSpec || !methodSpec.parameters) {
      return;
    }

    const bodyParam = methodSpec.parameters.find((p: any) => p.in === 'body');
    if (bodyParam?.schema) {
      this.validateAgainstSchema(bodyParam.schema, body, `Request validation for ${method} ${endpoint}`);
    }
  }

  private validateAgainstSchema(schema: any, data: any, context: string): void {
    const cacheKey = JSON.stringify(schema);
    let validate = this.schemaCache.get(cacheKey);

    if (!validate) {
      validate = this.ajv.compile(schema);
      this.schemaCache.set(cacheKey, validate);
    }

    const valid = validate(data);
    if (!valid) {
      const errors = this.ajv.errorsText(validate.errors);
      throw new Error(`${context} failed:\n${errors}`);
    }
  }

  validateModel(modelName: string, data: any): void {
    const schema = (swaggerSpec.definitions as any)[modelName];
    if (!schema) {
      throw new Error(`Model ${modelName} not found in swagger definitions`);
    }

    this.validateAgainstSchema(schema, data, `Model ${modelName} validation`);
  }
}

