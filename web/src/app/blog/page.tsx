import { getLandingConfig } from '@/lib/landing-server';
import { BlogClient } from '@/components/BlogClient';

export const dynamic = 'force-dynamic';

export default async function BlogPage() {
  const config = await getLandingConfig();
  return <BlogClient config={config} />;
}
