// app/api/register/route.js
import { createClient } from '@/lib/supabaseServer';
import { NextResponse } from 'next/server';

export async function POST(req) {
  try {
    const body = await req.json();
    const supabase = await createClient();

    const { email, password } = body;

    const { error } = await supabase.auth.signUp({ email, password });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    // Return success JSON instead of redirect
    return NextResponse.json({ message: 'Signup successful! Check your email to confirm.' });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
