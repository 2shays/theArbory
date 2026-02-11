import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export async function GET() {
  try {
    // Fetch the single row from sync_status table.
    const { data, error } = await supabase
      .from('sync_status')
      .select('last_success')
      .eq('id', 1)
      .single();

    // If .single() finds no rows, it returns a specific error code.
    // We can treat this as a valid state (no sync has happened yet).
    if (error && error.code === 'PGRST116') {
        return NextResponse.json({ last_success: null });
    }
    
    if (error) throw error;
    
    return NextResponse.json({ last_success: data?.last_success || null });
  } catch (error: any) {
    console.error(`Error fetching sync status: ${error.message}`);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
