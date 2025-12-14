import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://achqpggnixhmtcqepyye.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFjaHFwZ2duaXhobXRjcWVweXllIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjU2NzM0MDksImV4cCI6MjA4MTI0OTQwOX0._-mX5KFYBFm9eHuvodlv8DjQDnIXM1FFhGcn5WJva34';

export const supabase = createClient(supabaseUrl, supabaseKey);
