const http = require('http');

const APP_HTML = `<!DOCTYPE html>
<html>
<head><title>Demo Web App</title></head>
<body>
  <div id="loginView">
    <h1>Sign in</h1>
    <input id="username" placeholder="Username" />
    <input id="password" type="password" placeholder="Password" />
    <button id="signInBtn">Sign in</button>
    <p id="errorMsg" style="display:none;color:red">Invalid credentials</p>
  </div>
  <div id="homeView" style="display:none">
    <h1 id="welcomeMsg"></h1>
    <p>Account: <span id="accountName"></span></p>
    <button id="logoutBtn">Log out</button>
  </div>
  <script>
    document.getElementById('signInBtn').addEventListener('click', async () => {
      const u = document.getElementById('username').value;
      const p = document.getElementById('password').value;
      if (u === 'demo' && p === 'demo123') {
        const user = await fetch('/users/1').then(r => r.json());
        document.getElementById('welcomeMsg').textContent = 'Welcome back, ' + u + '!';
        document.getElementById('accountName').textContent = user.name;
        document.getElementById('loginView').style.display = 'none';
        document.getElementById('homeView').style.display = 'block';
      } else {
        document.getElementById('errorMsg').style.display = 'block';
      }
    });
    document.getElementById('logoutBtn').addEventListener('click', () => location.reload());
  </script>
</body>
</html>`;

const server = http.createServer((req, res) => {
  let body = '';
  req.on('data', c => body += c);
  req.on('end', () => {
    const send = (code, obj, type = 'application/json') => {
      res.writeHead(code, { 'Content-Type': type });
      res.end(typeof obj === 'string' ? obj : JSON.stringify(obj));
    };
    const url = req.url.split('?')[0];
    // Demo web application (UI automation target)
    if (req.method === 'GET' && url === '/app') return send(200, APP_HTML, 'text/html; charset=utf-8');
    // DEMO REST
    if (req.method === 'GET' && url === '/posts/1') return send(200, { id: 1, title: 'demo title', userId: 1 });
    if (req.method === 'POST' && url === '/posts') return send(201, { id: 101, ...JSON.parse(body || '{}') });
    // Users (mirrors jsonplaceholder /users/:id)
    if (req.method === 'GET' && /^\/users\/\d+$/.test(url)) {
      const id = Number(url.split('/')[2]);
      return send(200, { id, name: 'Leanne Graham', username: 'Bret', email: 'Sincere@april.biz' });
    }
    // SYSTEM_A
    if (req.method === 'POST' && url === '/api/v1/customers') {
      const b = JSON.parse(body || '{}');
      return send(201, { data: { customerId: 'C-123', type: b.type, name: b.name } });
    }
    // SYSTEM_B
    if (req.method === 'GET' && url === '/db/customers/C-123')
      return send(200, { record: { customerId: 'C-123', type: 'PREMIUM' } });
    // GraphQL
    if (req.method === 'POST' && url === '/graphql') {
      return send(200, { data: { user: { id: '42', name: 'Jane', email: 'jane@example.com' } } });
    }
    // SOAP
    if (req.method === 'POST' && url === '/ws/flights') {
      const xml = `<?xml version="1.0"?>
<soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/" xmlns:fl="http://system-c.example.com/flights">
  <soapenv:Body>
    <fl:GetFlightResponse><fl:FlightNumber>AC101</fl:FlightNumber><fl:Status>CONFIRMED</fl:Status></fl:GetFlightResponse>
  </soapenv:Body>
</soapenv:Envelope>`;
      return send(200, xml, 'text/xml; charset=utf-8');
    }
    send(404, { error: 'not found: ' + req.method + ' ' + url });
  });
});
server.listen(4545, () => console.log('Demo mock API + web app listening on http://localhost:4545 (REST + GraphQL + SOAP + /app UI)'));
