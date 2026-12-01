const BACKEND_ORIGIN = 'https://campusloop-api.rohovskyi.dev';

export async function onRequest(context: { request: Request }): Promise<Response> {
  const { request } = context;
  const incomingUrl = new URL(request.url);
  const targetUrl = `${BACKEND_ORIGIN}${incomingUrl.pathname}${incomingUrl.search}`;

  if (request.method === 'OPTIONS') {
    return new Response(null, {
      status: 204,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET,POST,PUT,PATCH,DELETE,OPTIONS',
        'Access-Control-Allow-Headers': 'Authorization,Content-Type,Accept',
        'Access-Control-Max-Age': '3600',
      },
    });
  }

  const headers = new Headers();
  const auth = request.headers.get('Authorization');
  if (auth) headers.set('Authorization', auth);
  const contentType = request.headers.get('Content-Type');
  if (contentType) headers.set('Content-Type', contentType);
  const accept = request.headers.get('Accept');
  if (accept) headers.set('Accept', accept);

  const hasBody = request.method !== 'GET' && request.method !== 'HEAD';
  const upstreamResponse = await fetch(targetUrl, {
    method: request.method,
    headers,
    body: hasBody ? request.body : undefined,
  });

  const respHeaders = new Headers(upstreamResponse.headers);
  respHeaders.delete('transfer-encoding');
  respHeaders.set('Access-Control-Allow-Origin', '*');

  const isNullBodyStatus =
    upstreamResponse.status === 204 ||
    upstreamResponse.status === 205 ||
    upstreamResponse.status === 304;

  return new Response(isNullBodyStatus ? null : upstreamResponse.body, {
    status: upstreamResponse.status,
    statusText: upstreamResponse.statusText,
    headers: respHeaders,
  });
}
