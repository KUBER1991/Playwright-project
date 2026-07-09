# SOAP APIs (SYSTEM_C, and any SOAP system)

Client: `SoapClient`. Selected when the system's `type` is `soap`.
It POSTs the envelope as `text/xml` with a `SOAPAction` header.

## Key insight
The XML response is parsed to a JS object with namespace prefixes
STRIPPED (`soapenv:Envelope` → `Envelope`). That means all the generic
JSON-path validation and store steps work on SOAP responses too:

```gherkin
Given I am working with the "SYSTEM_C" system
When I send a SOAP request to "/ws/flights" with action "GetFlight" and envelope:
  """
  <soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/"
                    xmlns:fl="http://system-c.example.com/flights">
    <soapenv:Body>
      <fl:GetFlightRequest>
        <fl:FlightNumber>{{flightNumber}}</fl:FlightNumber>
      </fl:GetFlightRequest>
    </soapenv:Body>
  </soapenv:Envelope>
  """
Then the response status code should be 200
And the response should have no SOAP fault
And the response attribute "Envelope.Body.GetFlightResponse.Status" should equal "CONFIRMED"
```

## Notes
- Large envelopes: put them in `test-data/payloads/*.xml` and use
  `using envelope file "booking.xml"`. Envelope files support `{{key}}`
  interpolation, which is how hybrid SOAP↔REST chaining works.
- XML attributes are exposed with an `@` prefix
  (e.g. `Envelope.Body.Response.@version`).
- Derive envelopes from the WSDL the user provides; if the WSDL is
  missing and the operation shape is unknown, ask for a sample request
  rather than guessing element names.
- Basic auth (common for SOAP) is configured in `systems.json`
  (`usernameEnv`/`passwordEnv`) — never in the feature file.
