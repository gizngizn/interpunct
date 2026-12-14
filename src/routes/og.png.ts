import type { APIContext } from "astro";
import { getPosts, getProjects, hasPage } from "../lib/entries";
import { siteTitle } from "../lib/features";
import { socialImage } from "../lib/social-image";
import { site } from "../site.config";

/** /og/site.png for ordinary pages, /og/writing/<post>.png and /og/projects/<project>.png. */
export async function getStaticPaths() {
  const posts = (await getPosts()).filter((p) => !p.data.image);
  const projects = (await getProjects()).filter((p) => hasPage(p) && !p.data.image);
  return [
    { params: { card: "site" }, props: { title: siteTitle, footer: new URL(site.url).host } },
    ...posts.map((p) => ({
      params: { card: `writing/${p.id}` },
      props: { title: p.data.title, footer: site.name },
    })),
    ...projects.map((p) => ({
      params: { card: `projects/${p.id}` },
      props: { title: p.data.title, footer: site.name },
    })),
  ];
}

export async function GET({ props }: APIContext) {
  const png = await socialImage(props.title, props.footer);
  return new Response(new Uint8Array(png), { headers: { "Content-Type": "image/png" } });
}
