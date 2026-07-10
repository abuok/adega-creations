-- Proper RLS policies for public inquiry submissions
-- Run this in Supabase Dashboard → SQL Editor

-- Enable RLS again
ALTER TABLE public.inquiries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.inquiry_items ENABLE ROW LEVEL SECURITY;

-- Drop all existing policies
DROP POLICY IF EXISTS "Public can submit inquiries" ON public.inquiries;
DROP POLICY IF EXISTS "Admins can view inquiries" ON public.inquiries;
DROP POLICY IF EXISTS "Admins can update inquiries" ON public.inquiries;
DROP POLICY IF EXISTS "Public can insert inquiry items" ON public.inquiry_items;
DROP POLICY IF EXISTS "Admins can view inquiry items" ON public.inquiry_items;

-- Create proper policies for inquiries
CREATE POLICY "Public can submit inquiries"
  ON public.inquiries
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

CREATE POLICY "Admins can inquiries"
  ON public.inquiries
  FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Create proper policies for inquiry_items
CREATE POLICY "Public can insert inquiry items"
  ON public.inquiry_items
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

CREATE POLICY "Admins can inquiry items"
  ON public.inquiry_items
  FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);
