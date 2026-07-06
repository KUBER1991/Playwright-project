const http = require('http');
const server = http.createServer((req, res) => {
  let body = '';
  req.on('data', c => body += c);
  req.on('end', () => {
    const send = (code, obj, type = 'application/json') => {
      res.writeHead(code, { 'Content-Type': type });
      res.end(typeof obj === 'string' ? obj : JSON.stringify(obj));
    };
    const url = req.url.split('?')[0];
    // DEMO REST
    if (req.method === 'GET' && url === '/posts/1') return send(200, { id: 1, title: 'demo title', userId: 1 });
    if (req.method === 'POST' && url === '/posts') return send(201, { id: 101, ...JSON.parse(body || '{}') });
    // Users (mirrors jsonplaceholder /users/:id)
    if (req.method === 'GET' && /^\/users\/\d+$/.test(url)) {
      const id = Number(url.split('/')[2]);
      return send(200, { id, name: 'Leanne Graham', username: 'Bret', email: 'Sincere@april.biz' });
    }
    // EIP
    if (req.method === 'POST' && url === '/api/v1/customers') {
      const b = JSON.parse(body || '{}');
      return send(201, { data: { customerId: 'C-123', type: b.type, name: b.name } });
    }
    // DBAAS
    if (req.method === 'GET' && url === '/db/customers/C-123')
      return send(200, { record: { customerId: 'C-123', type: 'PREMIUM' } });
    // GraphQL
    if (req.method === 'POST' && url === '/graphql') {
      return send(200, { data: { user: { id: '42', name: 'Jane', email: 'jane@example.com' } } });
    }
    // SOAP
    if (req.method === 'POST' && url === '/ws/flights') {
      const xml = `<?xml version="1.0"?>
<soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/" xmlns:fl="http://ifly.example.com/flights">
  <soapenv:Body>
    <fl:GetFlightResponse><fl:FlightNumber>AC101</fl:FlightNumber><fl:Status>CONFIRMED</fl:Status></fl:GetFlightResponse>
  </soapenv:Body>
</soapenv:Envelope>`;
      return send(200, xml, 'text/xml; charset=utf-8');
    }
    send(404, { error: 'not found: ' + req.method + ' ' + url });
  });
});
server.listen(4545, () => console.log('Demo mock API listening on http://localhost:4545 (REST + GraphQL + SOAP + EIP/DBAAS endpoints)'));
