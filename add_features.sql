-- Add quantity and stock status features
-- Run this in Supabase Dashboard → SQL Editor

-- Add quantity column to inquiry_items table
ALTER TABLE public.inquiry_items 
ADD COLUMN IF NOT EXISTS quantity INTEGER DEFAULT 1;

-- Add stock status column to inventory table
ALTER TABLE public.inventory 
ADD COLUMN IF NOT EXISTS stock_status TEXT DEFAULT 'In Stock' 
CHECK (stock_status IN ('In Stock', 'Limited', 'Out of Stock'));

-- Add stock quantity column to inventory table
ALTER TABLE public.inventory 
ADD COLUMN IF NOT EXISTS stock_quantity INTEGER DEFAULT 1;
