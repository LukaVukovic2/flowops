import {supabase} from './src/config/database.js';

const {data, error} = await supabase
  .from('announcements')
  .select('id, title, is_published')
  .limit(10);

console.log('Total announcements:', data?.length || 0);
if (data && data.length > 0) {
  data.forEach(a => console.log(`  - ${a.title} (published: ${a.is_published})`));
} else {
  console.log('No announcements in database');
}
