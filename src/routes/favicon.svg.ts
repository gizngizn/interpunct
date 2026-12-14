import { site } from "../site.config";

/** The menu dot, in your colour. Put a favicon of your own in public/ to replace it. */
export const GET = () =>
  new Response(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><circle cx="16" cy="16" r="11" fill="${site.dot}"/></svg>`,
    { headers: { "Content-Type": "image/svg+xml" } },
  );
