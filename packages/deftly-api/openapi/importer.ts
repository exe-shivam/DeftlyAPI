// SPDX-License-Identifier: MIT
// Copyright 2026 Deftly Solutions

export interface JsonSchemaLike {
  type?: string | string[];
  properties?: Record<string, JsonSchemaLike>;
  required?: string[];
  enum?: unknown[];
  format?: string;
  items?: JsonSchemaLike;
  additionalProperties?: boolean | JsonSchemaLike;
  $ref?: string;
}

export interface DiscoveredParameter {
  name: string;
  in: 'query' | 'path' | 'header' | 'cookie';
  required: boolean;
  schema?: JsonSchemaLike;
}

export interface DiscoveredEndpoint {
  method: string;
  path: string;
  operationId?: string;
  parameters: DiscoveredParameter[];
  requestSchema?: JsonSchemaLike;
  responses: Record<string, { description?: string; schema?: JsonSchemaLike }>;
  securityRequired: boolean;
  securitySchemes: string[];
}

export interface ImportedOpenApiSpec {
  version: string;
  title: string;
  apiVersion: string;
  endpoints: DiscoveredEndpoint[];
  unsupportedFeatures: string[];
  /** Original specification preserved intact. */
  rawSpec: Record<string, unknown>;
}

const HTTP_METHODS = new Set(['get', 'post', 'put', 'patch', 'delete', 'head', 'options']);

export function importOpenApiSpec(rawSpec: Record<string, unknown>): ImportedOpenApiSpec {
  const version = typeof rawSpec.openapi === 'string' ? rawSpec.openapi : '';
  if (!version.startsWith('3.0') && !version.startsWith('3.1')) {
    throw new Error(`Unsupported OpenAPI version "${version || 'missing'}"; expected 3.0.x or 3.1.x`);
  }

  const info = (rawSpec.info ?? {}) as Record<string, unknown>;
  const paths = (rawSpec.paths ?? {}) as Record<string, Record<string, unknown>>;
  const globalSecurity = Array.isArray(rawSpec.security) ? (rawSpec.security as Array<Record<string, unknown>>) : [];
  const unsupportedFeatures: string[] = [];

  if (rawSpec.webhooks) unsupportedFeatures.push('webhooks discovery not yet implemented');
  if (rawSpec.callbacks) unsupportedFeatures.push('callbacks discovery not yet implemented');

  const endpoints: DiscoveredEndpoint[] = [];
  for (const [pathKey, pathItem] of Object.entries(paths)) {
    if (!pathItem || typeof pathItem !== 'object') continue;
    for (const [method, opObj] of Object.entries(pathItem)) {
      if (!HTTP_METHODS.has(method.toLowerCase()) || !opObj || typeof opObj !== 'object') continue;
      const op = opObj as Record<string, unknown>;
      const parameters: DiscoveredParameter[] = Array.isArray(op.parameters)
        ? (op.parameters as DiscoveredParameter[]).map((p) => ({
            name: String(p.name ?? ''),
            in: p.in,
            required: Boolean(p.required),
            schema: p.schema,
          }))
        : [];

      let requestSchema: JsonSchemaLike | undefined;
      const reqBody = op.requestBody as { content?: Record<string, { schema?: JsonSchemaLike }> } | undefined;
      if (reqBody?.content?.['application/json']?.schema) {
        requestSchema = reqBody.content['application/json'].schema;
      }

      const responses: DiscoveredEndpoint['responses'] = {};
      const respObj = (op.responses ?? {}) as Record<string, { description?: string; content?: Record<string, { schema?: JsonSchemaLike }> }>;
      for (const [code, r] of Object.entries(respObj)) {
        responses[code] = {
          description: r?.description,
          schema: r?.content?.['application/json']?.schema,
        };
      }

      const opSecurity = Array.isArray(op.security) ? (op.security as Array<Record<string, unknown>>) : globalSecurity;
      const securitySchemes = Array.from(new Set(opSecurity.flatMap((s) => Object.keys(s))));

      endpoints.push({
        method: method.toUpperCase(),
        path: pathKey,
        operationId: typeof op.operationId === 'string' ? op.operationId : undefined,
        parameters,
        requestSchema,
        responses,
        securityRequired: securitySchemes.length > 0,
        securitySchemes,
      });
    }
  }

  return {
    version,
    title: typeof info.title === 'string' ? info.title : 'Untitled API',
    apiVersion: typeof info.version === 'string' ? info.version : '0.0.0',
    endpoints,
    unsupportedFeatures,
    rawSpec,
  };
}
