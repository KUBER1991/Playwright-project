import { BaseApiClient, ApiResponse } from './BaseApiClient';

/**
 * SOAP client (e.g. SYSTEM_C system).
 * Sends the XML envelope as text/xml with a SOAPAction header.
 * Responses are auto-parsed to JS objects (namespaces stripped),
 * so the same JSON-path validation steps work on SOAP responses.
 */
export class SoapClient extends BaseApiClient {
  async call(path: string, soapAction: string, envelope: string, headers?: Record<string, string>): Promise<ApiResponse> {
    return this.post(path, {
      headers: {
        'Content-Type': 'text/xml; charset=utf-8',
        SOAPAction: soapAction,
        ...(headers ?? {})
      },
      text: envelope
    });
  }
}
