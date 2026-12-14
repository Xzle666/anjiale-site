// Step 2: GitHub sends the code back here. Exchange it for a token and hand
// the token to the Decap window that opened this popup.

exports.handler = async (event) => {
  const code = event.queryStringParameters && event.queryStringParameters.code;
  const clientId = process.env.GITHUB_CLIENT_ID;
  const clientSecret = process.env.GITHUB_CLIENT_SECRET;

  const page = (status, payload) => ({
    statusCode: 200,
    headers: { 'Content-Type': 'text/html; charset=utf-8' },
    body: `<!DOCTYPE html><html><body><script>
      (function () {
        var message = 'authorization:github:${status}:' + ${JSON.stringify(payload)};
        function receive(e) {
          if (!window.opener) return;
          window.opener.postMessage(message, e.origin);
          window.removeEventListener('message', receive, false);
        }
        window.addEventListener('message', receive, false);
        if (window.opener) window.opener.postMessage('authorizing:github', '*');
        setTimeout(function () { window.close(); }, 2500);
      })();
    </script><p style="font-family:sans-serif;padding:24px">${
      status === 'success' ? 'Signed in. You can close this window.' : 'Sign-in failed: ' + payload
    }</p></body></html>`,
  });

  if (!code) return page('error', 'no code returned');
  if (!clientId || !clientSecret) return page('error', 'OAuth keys missing on the site');

  try {
    const res = await fetch('https://github.com/login/oauth/access_token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ client_id: clientId, client_secret: clientSecret, code }),
    });
    const data = await res.json();
    if (data.error || !data.access_token) return page('error', data.error || 'token exchange failed');
    return page('success', JSON.stringify({ token: data.access_token, provider: 'github' }));
  } catch (err) {
    return page('error', 'network error');
  }
};
