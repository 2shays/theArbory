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

// POST a new source (add subreddit ONLY)
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name } = body;

    if (!name) {
      return NextResponse.json({ error: 'Subreddit name cannot be empty.' }, { status: 400 });
    }

    const sanitizedName = name
      .trim()
      .replace(/^(https?:\/\/)?(www\.)?reddit\.com\/r\//i, '')
      .replace(/^[rR]\//i, '')
      .replace(/\/+$/, '')
      .replace(/\s/g, '');

    if (!sanitizedName || sanitizedName.includes('/')) {
      return NextResponse.json({ error: 'Invalid subreddit name provided.' }, { status: 400 });
    }

    const sourceToInsert = {
      name: sanitizedName,
      type: 'reddit' as const,
      url: `https://www.reddit.com/r/${sanitizedName}/.rss`,
    };

    const { data, error } = await supabase
      .from('sources')
      .insert(sourceToInsert)
      .select();

    if (error) {
      if (error.code === '23505') { // unique_violation
        return NextResponse.json({ error: `Source 'r/${sourceToInsert.name}' already exists.` }, { status: 409 });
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
        const { searchParams } = new URL(request.url);
        const id = searchParams.get('id');
        
        if (!id) {
            return NextResponse.json({ error: 'Source ID is required.' }, { status: 400 });
        }

        // To prevent foreign key violations, we must delete dependents in the correct order.
        // The error "posts_word_count_post_id_fkey" tells us we must clear 'posts_word_count' before 'posts'.

        // 1. Get all post IDs for the source to be deleted.
        const { data: posts, error: getPostsError } = await supabase
            .from('posts')
            .select('id')
            .eq('source_id', id);

        if (getPostsError) throw getPostsError;

        if (posts && posts.length > 0) {
            const postIds = posts.map(p => p.id);

            // 2. Delete from the 'posts_word_count' join table first.
            // This table is inferred from the error message.
            const { error: wordCountError } = await supabase
                .from('posts_word_count')
                .delete()
                .in('post_id', postIds);
            
            // We'll throw the error if it occurs, which will be caught below.
            if (wordCountError) throw wordCountError;

            // 3. Now, delete the posts themselves. Comments are deleted via 'ON DELETE CASCADE'.
            const { error: postsError } = await supabase
                .from('posts')
                .delete()
                .in('id', postIds);

            if (postsError) throw postsError;
        }

        // 4. Finally, delete the source itself.
        const { error: sourceError } = await supabase.from('sources').delete().eq('id', id);

        if (sourceError) throw sourceError;

        return NextResponse.json({ message: 'Source and all its content have been removed.' });

    } catch (error: any) {
        // This single catch block will handle errors from any of the steps above.
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
