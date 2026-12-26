'use server';

export async function joinNewsletter(_prevState: string, formData: FormData): Promise<string> {
  const value = formData.get('email');
  const email = typeof value === 'string' ? value.trim() : '';

  if (!email || !email.includes('@')) {
    return 'Please enter a valid email address.';
  }

  return 'Subscribed locally.';
}
