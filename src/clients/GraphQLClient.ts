import { BaseApiClient, ApiResponse } from './BaseApiClient';

/**
 * GraphQL client (e.g. backend system A).
 * Sends POST {query, variables} to the system's graphqlPath (default /graphql).
 */
export class GraphQLClient extends BaseApiClient {
  async query(query: string, variables?: Record<string, unknown>, headers?: Record<string, string>): Promise<ApiResponse> {
    const path = this.system.graphqlPath ?? '/graphql';
    return this.post(path, {
      headers: { 'Content-Type': 'application/json', ...(headers ?? {}) },
      data: { query, variables: variables ?? {} }
    });
  }
}
