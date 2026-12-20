export async function onRequest(context) {
  const url = new URL(context.request.url);
  if (url.pathname.startsWith("/api/") && context.request.method !== "GET" && context.request.method !== "HEAD") {
    const origin = context.request.headers.get("Origin");
    if (origin && origin !== url.origin) return new Response(JSON.stringify({error:"Origem não permitida."}),{status:403,headers:{"Content-Type":"application/json"}});
  }
  const response = await context.next();
  const headers = new Headers(response.headers);
  headers.set("X-Content-Type-Options","nosniff");
  headers.set("Referrer-Policy","strict-origin-when-cross-origin");
  headers.set("X-Frame-Options","DENY");
  headers.set("Permissions-Policy","camera=(), microphone=(), geolocation=()");
  return new Response(response.body,{status:response.status,statusText:response.statusText,headers});
}