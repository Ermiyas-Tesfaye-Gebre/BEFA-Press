const https = require('https');

const pageId = '1009218072265109';
const accessToken = 'EAAmIpbB4OZCsBQWMF6QThc9AmXefXu2Y3vBqyjzn2P91DqZCGjgnegQEype3JV82JeFXobfrp8lziMm8mZB4DvJKE34FVaZCg0UNWfKmX5r3FpY0F5cddjXu434O9lYUPYR9tDkULBfuGbNebgDL66ZAtTJ4s9anV3CGpiXHXUzQEiZCdoUVPIJBKQyHqBJLqvms4ZC45ReL075ZAnoAW82Ea54IdwuBgOf6ewEZBRmHuWNaZAQMCLEZCyOasQZD';
const message = 'Test Post from BEFA Press Debug Script';
const link = 'https://befapress.com';

const postData = JSON.stringify({
  message: message,
  link: link,
  access_token: accessToken,
  published: true
});

const options = {
  hostname: 'graph.facebook.com',
  path: `/v19.0/${pageId}/feed`,
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Content-Length': Buffer.byteLength(postData)
  }
};

console.log('Sending request to Facebook Graph API...');

const req = https.request(options, (res) => {
  console.log(`STATUS: ${res.statusCode}`);
  let data = '';
  res.on('data', (chunk) => { data += chunk; });
  res.on('end', () => {
    console.log('BODY:', data);
  });
});

req.on('error', (e) => {
  console.error(`problem with request: ${e.message}`);
});

req.write(postData);
req.end();
