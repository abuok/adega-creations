-- Update existing inventory items with default stock values
-- Run this in Supabase Dashboard → SQL Editor

UPDATE public.inventory
SET 
  stock_status = 'In Stock',
  stock_quantity = 1
WHERE stock_status IS NULL OR stock_quantity IS NULL;
