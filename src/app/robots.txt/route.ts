import { SITE_URL } from '@/lib/constants';

const BASE_URL = SITE_URL.replace(/\/$/, '');

// Directory-style rules use a trailing slash so they don't match
// look-alike public paths such as /devices or /api-docs.
const PRIVATE_PATHS = [
  '/dashboard/',
  '/admin/',
  '/superadmin/',
  '/dev/',
  '/api/',
  '/login',
  '/register',
  '/unauthorized',
];

// Crawlers used mainly for AI model training: blocked to match ai-train=no.
const TRAINING_BOTS = [
  'GPTBot',
  'ClaudeBot',
  'CCBot',
  'Google-Extended',
  'Applebot-Extended',
  'ImagesiftBot',
];

export const dynamic = 'force-static';

export async function GET() {
  const defaultRules = [
    'User-agent: *',
    'Allow: /',
    ...PRIVATE_PATHS.map((p) => `Disallow: ${p}`),
  ].join('\n');

  const trainingRules = [
    ...TRAINING_BOTS.map((ua) => `User-agent: ${ua}`),
    'Disallow: /',
  ].join('\n');

  const robots = `# AeroTurbineSpare robots.txt
# AI content usage preferences (Content-Signals, https://contentsignals.org/)
# - ai-train:  NO training on site content
# - search:    YES to AI search engines / answer engines
# - ai-input:  NO use as raw model input
Content-Signal: ai-train=no, search=yes, ai-input=no

${defaultRules}

${trainingRules}

Sitemap: ${BASE_URL}/sitemap.xml
`;

  return new Response(robots, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=3600, s-maxage=3600',
    },
  });
}