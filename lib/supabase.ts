// lib/supabase.ts
// ─────────────────────────────────────────────────────────────
// Single Supabase client instance shared across the entire app.
// Import { supabase } wherever you need DB or Storage access.
// ─────────────────────────────────────────────────────────────

import { createClient } from '@supabase/supabase-js';

const supabaseUrl  = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey  = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

// For demo mode: if credentials are missing, create a mock client
export const isDemoMode = !supabaseUrl || !supabaseKey || supabaseUrl.includes('YOUR_PROJECT_REF');

export const supabase = isDemoMode 
  ? null 
  : createClient(supabaseUrl!, supabaseKey!);

// Client-side Supabase instance for use in browser components
export const createBrowserClient = () => {
  if (isDemoMode) return null;
  return createClient(supabaseUrl!, supabaseKey!);
};

// ─────────────────────────────────────────────────────────────
// TypeScript types matching the database schema exactly
// ─────────────────────────────────────────────────────────────

export type InventoryItem = {
  id: string;
  title: string;
  description: string | null;
  image_url: string | null;
  status: 'Available' | 'Reserved' | 'Sold';
  stock_status: 'In Stock' | 'Limited' | 'Out of Stock';
  stock_quantity: number;
  created_at: string;
};

export type Inquiry = {
  id: string;
  client_name: string;
  client_email: string;
  delivery_location: string | null;
  status: 'New' | 'Quoted' | 'Closed';
  created_at: string;
};

export type InquiryItem = {
  inquiry_id: string;
  item_id: string;
  quantity: number;
};

// Extended type used in the admin inbox view
export type InquiryWithItems = Inquiry & {
  inquiry_items: Array<{
    item_id: string;
    inventory: Pick<InventoryItem, 'id' | 'title' | 'image_url'>;
  }>;
};
