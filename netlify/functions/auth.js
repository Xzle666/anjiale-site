// Step 1 of the Decap CMS GitHub login: bounce the browser to GitHub.
// Requires GITHUB_CLIENT_ID in the Netlify environment.

exports.handler = async (event) => {
  const clientId = process.env.GITHUB_CLIENT_ID;
  const host = event.headers['x-forwarded-host'] || event.headers.host;
  const proto = event.headers['x-forwarded-proto'] || 'https';
  const base = `${proto}://${host}`;

  if (!clientId) {
    return {
      statusCode: 500,
      headers: { 'Content-Type': 'text/html; charset=utf-8' },
      body: '<p style="font-family:sans-serif">GITHUB_CLIENT_ID is not set on this site yet.</p>',
    };
  }

  const url = new URL('https://github.com/login/oauth/authorize');
  url.searchParams.set('client_id', clientId);
  url.searchParams.set('redirect_uri', `${base}/.netlify/functions/callback`);
  url.searchParams.set('scope', 'repo,user');

  return { statusCode: 302, headers: { Location: url.toString() } };
};
