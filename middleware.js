// Per-route metadata for crawlers. The browser still runs the SPA router,
// which applies the same titles client-side. Only the head metadata is
// stamped here, so each route carries its own title, description and
// self-referencing canonical instead of duplicating the homepage.

const ORIGIN = 'https://www.canyongm.com';
const HOME_TITLE = 'Canyon Global | Global Technology Investor';
const HOME_DESC = 'Canyon Global is a global technology investor across buyouts, growth equity, and venture.';

const PAGES = {
  '/': {
    title: HOME_TITLE,
    description: HOME_DESC
  },
  '/about': {
    title: 'About | Canyon Global',
    description: 'Canyon Global is an investment firm making venture, growth and control buyout investments.'
  },
  '/contact': {
    title: 'Contact | Canyon Global',
    description: 'Contact Canyon Global. General inquiries at info@canyongm.com; press and media inquiries at media@canyongm.com.'
  },
  '/privacy': {
    title: 'Privacy policy | Canyon Global',
    description: 'Privacy policy for Canyon Global. Canyon Global is the data controller of the personal information described in this notice.'
  },
  '/disclaimer': {
    title: 'Disclaimer | Canyon Global',
    description: 'Unless otherwise specified, all communications and content on this website are issued by Canyon Global. This website is provided for general information purposes only.'
  }
};

export function renderPage(html, pathname) {
  const page = PAGES[pathname];
  if (!page || !html.includes('<title>' + HOME_TITLE + '</title>')) return html;
  const canonical = ORIGIN + (pathname === '/' ? '/' : pathname);
  const swap = (from, to) => { html = html.split(from).join(to); };
  swap('<title>' + HOME_TITLE + '</title>', '<title>' + page.title + '</title>');
  swap('content="' + HOME_DESC + '"', 'content="' + page.description + '"');
  swap('href="' + ORIGIN + '/"', 'href="' + canonical + '"');
  swap('content="' + HOME_TITLE + '"', 'content="' + page.title + '"');
  swap('content="' + ORIGIN + '/"', 'content="' + canonical + '"');
  return html;
}

export const config = {
  matcher: ['/', '/about', '/contact', '/privacy', '/disclaimer']
};

export default async function middleware(request) {
  const url = new URL(request.url);
  if (!PAGES[url.pathname]) return;
  const asset = new URL('/index.html', url);
  const upstream = await fetch(asset);
  if (!upstream.ok) return upstream;
  const html = renderPage(await upstream.text(), url.pathname);
  return new Response(html, {
    status: 200,
    headers: {
      'content-type': 'text/html; charset=utf-8',
      'cache-control': 'public, max-age=0, must-revalidate'
    }
  });
}
