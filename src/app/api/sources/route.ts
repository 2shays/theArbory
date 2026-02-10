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

// POST a new source (add subreddit OR external feed)
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, type = 'reddit', url } = body;

    if (!name) {
      return NextResponse.json({ error: 'Source name cannot be empty.' }, { status: 400 });
    }

    let sourceToInsert;

    if (type === 'reddit') {
      const sanitizedName = name
        .trim()
        .replace(/^(https?:\/\/)?(www\.)?reddit\.com\/r\//i, '')
        .replace(/^[rR]\//i, '')
        .replace(/\/+$/, '')
        .replace(/\s/g, '');

      if (!sanitizedName || sanitizedName.includes('/')) {
        return NextResponse.json({ error: 'Invalid subreddit name provided for type "reddit".' }, { status: 400 });
      }

      sourceToInsert = {
        name: sanitizedName,
        type: 'reddit',
        url: `https://www.reddit.com/r/${sanitizedName}/.rss`,
      };
    } else if (type === 'external') {
      if (!url) {
        return NextResponse.json({ error: 'A URL is required for external sources.' }, { status: 400 });
      }
      try {
        new URL(url); // Validate URL format
      } catch (_) {
        return NextResponse.json({ error: 'Invalid URL format for external source.' }, { status: 400 });
      }
      sourceToInsert = {
        name: name.trim(),
        type: 'external',
        url,
      };
    } else {
      return NextResponse.json({ error: `Invalid source type: ${type}` }, { status: 400 });
    }

    const { data, error } = await supabase
      .from('sources')
      .insert(sourceToInsert)
      .select();

    if (error) {
      if (error.code === '23505') { // unique_violation
        return NextResponse.json({ error: `Source '${sourceToInsert.name}' already exists.` }, { status: 409 });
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

        // First, delete all posts associated with this source.
        // The foreign key on the 'comments' table has ON DELETE CASCADE,
        // so comments associated with these posts will also be deleted.
        const { error: postsError } = await supabase.from('posts').delete().eq('source_id', id);

        if (postsError) {
            // Re-throw the error to be caught by the catch block
            throw postsError;
        }

        // Then, delete the source itself.
        const { error: sourceError } = await supabase.from('sources').delete().eq('id', id);

        if (sourceError) {
            // Re-throw the error to be caught by the catch block
            throw sourceError;
        }

        return NextResponse.json({ message: 'Source and all its content have been removed.' });

    } catch (error: any) {
        // Now, this will catch errors from either deletion.
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
