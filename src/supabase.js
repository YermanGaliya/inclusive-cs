import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://oudfzeaonovxiazaagje.supabase.co';
const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im91ZGZ6ZWFvbm92eGlhemFhZ2plIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODAzOTY0NjIsImV4cCI6MjA5NTk3MjQ2Mn0.3GQbZP6yyjke5uWUTzLIeKNkofyMRnix2FCg1GKQVJI';

export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);
