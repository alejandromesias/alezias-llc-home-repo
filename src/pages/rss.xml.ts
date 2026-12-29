import rss from '@astrojs/rss';
import { BRANDS } from '../config/brands.config';
import { siteConfig } from '../config/site.config';
import { getPosts, postPath } from '../lib/blog';
import { getPageContent } from '../lib/page-content';

export async function GET() {
  const posts = await getPosts(siteConfig.i18n.defaultLocale);
  // The home page's description is the description of the site.
  const home = await getPageContent('home', siteConfig.i18n.defaultLocale);

  return rss({
    title: siteConfig.name,
    description: home.meta.description,
    site: siteConfig.url,
    // Entries have no trailing slash, the form the sitemap and the Worker use.
    trailingSlash: false,
    items: posts.map((post) => ({
      title: post.data.title,
      description: post.data.description,
      link: postPath(post),
      pubDate: post.data.publishDate,
      categories: [BRANDS[post.data.brand].name],
      author: post.data.author,
    })),
    customData: `<language>${siteConfig.i18n.defaultLocale}</language>`,
  });
}
