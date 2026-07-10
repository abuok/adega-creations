-- Fix RLS policy to allow public inquiry submissions
-- Run this in Supabase Dashboard → SQL Editor

-- Drop existing policy
DROP POLICY IF EXISTS "Public can submit inquiries" ON public.inquiries;

-- Create more permissive policy
CREATE POLICY "Public can submit inquiries"
  ON public.inquiries
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

-- Also fix inquiry_items policy
DROP POLICY IF EXISTS "Public can insert inquiry items" ON public.inquiry_items;

CREATE POLICY "Public can insert inquiry items"
  ON public.inquiry_items
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);
