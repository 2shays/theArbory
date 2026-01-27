import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

// GET all sources
export async function GET() {
  try {
    const { data, error } = await supabase.from('sources').select('*');
    if (error) throw error;
    return NextResponse.json(data);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// POST a new source (add subreddit)
export async function POST(request: Request) {
  try {
    const { name } = await request.json();
    // Aggressively sanitize the name to get just the subreddit
    const sanitizedName = name
      .trim()
      .replace(/^(https?:\/\/)?(www\.)?reddit\.com\/r\//i, '') // Remove full URL parts
      .replace(/^[rR]\//i, '') // Remove leading r/
      .replace(/\/+$/, '') // Remove trailing slashes
      .replace(/[\s/]/g, ''); // Remove any remaining spaces or slashes

    if (!sanitizedName) {
      return NextResponse.json({ error: 'Subreddit name cannot be empty.' }, { status: 400 });
    }

    const { data, error } = await supabase
      .from('sources')
      .insert({
        name: sanitizedName,
        type: 'reddit',
        url: `https://www.reddit.com/r/${sanitizedName}/.rss`,
      })
      .select();

    if (error) {
        if (error.code === '23505') { // unique_violation
             return NextResponse.json({ error: `Subreddit 'r/${sanitizedName}' already exists.` }, { status: 409 });
        }
        throw error;
    }
    
    return NextResponse.json(data);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// DELETE a source
export async function DELETE(request: Request) {
    try {
        const { id } = await request.json();
        if (!id) {
            return NextResponse.json({ error: 'Source ID is required.' }, { status: 400 });
        }

        const { error } = await supabase.from('sources').delete().eq('id', id);
        if (error) throw error;

        return NextResponse.json({ message: 'Source removed successfully.' });

    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
