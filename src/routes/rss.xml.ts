import rss from "@astrojs/rss";
import type { APIContext } from "astro";
import { getPosts, postHref } from "../lib/entries";
import { siteTitle } from "../lib/features";
import { site } from "../site.config";

export async function GET(context: APIContext) {
  const posts = await getPosts();
  return rss({
    title: siteTitle,
    description: site.description,
    site: context.site!,
    items: posts.map((post) => ({
      title: post.data.title,
      description: post.data.description,
      pubDate: post.data.date,
      link: postHref(post),
      categories: post.data.tags,
    })),
    customData: `<language>${site.lang}</language>`,
    trailingSlash: true,
  });
}
