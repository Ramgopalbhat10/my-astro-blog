import { defineMiddleware } from "astro:middleware";

// Cloudflare Rocket Loader holds scripts back until after page load, so clicks do nothing until then.
export const onRequest = defineMiddleware(async (_, next) => {
  const response = await next();
  if (!response.headers.get("content-type")?.includes("text/html")) return response;
  const html = await response.text();
  return new Response(
    html.replaceAll("<script type=\"module\"", "<script data-cfasync=\"false\" type=\"module\""),
    response,
  );
});
