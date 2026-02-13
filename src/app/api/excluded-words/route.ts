import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

// GET all excluded words
export async function GET() {
  try {
    const { data, error } = await supabase.from('excluded_words').select('word');
    if (error) throw error;
    return NextResponse.json(data);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// POST a new word to exclude
export async function POST(request: Request) {
  try {
    const { word } = await request.json();
    if (!word) {
      return NextResponse.json({ error: 'Word cannot be empty.' }, { status: 400 });
    }

    const { data, error } = await supabase
      .from('excluded_words')
      .insert({ word })
      .select();

    if (error) {
      if (error.code === '23505') { // unique_violation
        return NextResponse.json({ error: `Word '${word}' is already excluded.` }, { status: 409 });
      }
      throw error;
    }

    return NextResponse.json(data);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// DELETE an excluded word (restore it)
export async function DELETE(request: Request) {
    try {
        const { searchParams } = new URL(request.url);
        const word = searchParams.get('word');
        
        if (!word) {
            return NextResponse.json({ error: 'Word is required.' }, { status: 400 });
        }

        const { error } = await supabase.from('excluded_words').delete().eq('word', word);

        if (error) throw error;

        return NextResponse.json({ message: `Word '${word}' has been restored.` });
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
