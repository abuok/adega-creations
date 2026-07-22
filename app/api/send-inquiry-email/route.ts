import { NextRequest, NextResponse } from 'next/server';
import { Resend } from 'resend';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, email, location, items } = body;

    // Skip email sending if API key is not configured
    if (!process.env.RESEND_API_KEY) {
      console.log('Resend API key not configured, skipping email send');
      return NextResponse.json({ success: true, message: 'Email skipped (API key not configured)' });
    }

    const resend = new Resend(process.env.RESEND_API_KEY);

    // Format items list for email
    const itemsList = items.map((item: any) => 
      `- ${item.title} (Qty: ${item.quantity})`
    ).join('\n');

    const emailContent = `
New Inquiry Received

Client Details:
- Name: ${name}
- Email: ${email}
- Location: ${location}

Requested Items:
${itemsList}

Total Items: ${items.length}

Please log in to the admin panel to review and respond to this inquiry.
    `.trim();

    const { data, error } = await resend.emails.send({
      from: 'Adega Creations <onboarding@resend.dev>',
      to: process.env.ADMIN_EMAIL || 'your-email@example.com',
      subject: `New Inquiry from ${name}`,
      text: emailContent,
    });

    if (error) {
      console.error('Resend error:', error);
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({ success: true, data });
  } catch (error) {
    console.error('Email sending error:', error);
    return NextResponse.json({ error: 'Failed to send email' }, { status: 500 });
  }
}
