import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.SUPABASE_URL || 'https://putjowciegpzdheideaf.supabase.co';
// Legacy anon key format was disabled platform-wide by Supabase on
// 2026-04-06 -- see src/lib/supabase.ts for the same fix.
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY || 'sb_publishable_gGmqR81ZdJV5HOwbeWgPAA_nSZsQER6';

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function checkBlogPosts() {
  try {
    console.log('Testing Supabase connection to blog_posts...');
    const { data, error } = await supabase
      .from('blog_posts')
      .select('*')
      .eq('status', 'published')
      .order('published_at', { ascending: false })
      .limit(5);

    if (error) {
      console.error('Supabase error:', error.message);
      process.exitCode = 1;
      return;
    }

    if (!data || data.length === 0) {
      console.log('No published blog posts found.');
    } else {
      console.log(`Found ${data.length} published blog posts.`);
      for (const post of data) {
        console.log(`- ${post.title} (slug: ${post.slug}, published_at: ${post.published_at})`);
      }
    }
  } catch (e) {
    console.error('Unexpected error:', e?.message || e);
    process.exitCode = 1;
  }
}

checkBlogPosts();