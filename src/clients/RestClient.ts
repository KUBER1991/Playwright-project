import { BaseApiClient } from './BaseApiClient';

/**
 * REST client for systems like SYSTEM_A and SYSTEM_B.
 * Inherits every HTTP method from BaseApiClient; add REST-specific
 * helpers here only when a pattern repeats across many features.
 */
export class RestClient extends BaseApiClient {}
