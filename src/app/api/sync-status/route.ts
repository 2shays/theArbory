import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export async function GET() {
  try {
    // Fetch the most recent sync status timestamp.
    const { data, error } = await supabase
      .from('sync_status')
      .select('last_synced_at')
      .order('last_synced_at', { ascending: false })
      .limit(1)
      .single();

    // If .single() finds no rows, it returns a specific error code.
    // We can treat this as a valid state (no sync has happened yet).
    if (error && error.code === 'PGRST116') {
        return NextResponse.json({ last_synced_at: null });
    }
    
    if (error) throw error;
    
    return NextResponse.json({ last_synced_at: data?.last_synced_at || null });
  } catch (error: any) {
    console.error(`Error fetching sync status: ${error.message}`);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
