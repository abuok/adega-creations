-- Disable RLS permanently for inquiry tables
-- This allows public submissions without policy issues
-- Run this in Supabase Dashboard → SQL Editor

ALTER TABLE public.inquiries DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.inquiry_items DISABLE ROW LEVEL SECURITY;
