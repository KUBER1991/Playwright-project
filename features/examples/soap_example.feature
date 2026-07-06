@soap @example
Feature: SOAP example (IFLY style)

  Scenario: Get flight details via SOAP and validate the parsed envelope
    Given I am working with the "IFLY" system
    When I send a SOAP request to "/ws/flights" with action "GetFlight" and envelope:
      """
      <soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/"
                        xmlns:fl="http://ifly.example.com/flights">
        <soapenv:Header/>
        <soapenv:Body>
          <fl:GetFlightRequest>
            <fl:FlightNumber>AC101</fl:FlightNumber>
          </fl:GetFlightRequest>
        </soapenv:Body>
      </soapenv:Envelope>
      """
    Then the response status code should be 200
    And the response should have no SOAP fault
    And the response attribute "Envelope.Body.GetFlightResponse.FlightNumber" should equal "AC101"
    And I store the response attribute "Envelope.Body.GetFlightResponse.FlightNumber" as "flightNumber"
