-- ============================================================
-- Adega Creations RFQ Catalog — Supabase Schema
-- Run this entire file in: Supabase Dashboard → SQL Editor
-- ============================================================


-- ─────────────────────────────────────────────
-- 1. TABLES
-- ─────────────────────────────────────────────

-- Inventory: every item in the Adega Creations catalog
CREATE TABLE public.inventory (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title       TEXT NOT NULL,
  description TEXT,
  image_url   TEXT,
  status      VARCHAR(50) NOT NULL DEFAULT 'Available', -- 'Available' | 'Pending' | 'Sold'
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Inquiries: one row per RFQ submission from a client
CREATE TABLE public.inquiries (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  client_name       TEXT NOT NULL,
  client_email      TEXT NOT NULL,
  delivery_location TEXT NOT NULL,
  status            VARCHAR(50) NOT NULL DEFAULT 'New', -- 'New' | 'Reviewed' | 'Quoted' | 'Closed'
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Inquiry Items: join table linking inquiries ↔ inventory
CREATE TABLE public.inquiry_items (
  inquiry_id  UUID NOT NULL REFERENCES public.inquiries(id) ON DELETE CASCADE,
  item_id     UUID NOT NULL REFERENCES public.inventory(id) ON DELETE CASCADE,
  PRIMARY KEY (inquiry_id, item_id)
);


-- ─────────────────────────────────────────────
-- 2. STORAGE BUCKET
-- ─────────────────────────────────────────────

-- Create a public bucket for Adega Creations item images.
-- NOTE: After running this SQL, also go to:
--   Storage → antiquities_images → Policies
-- and confirm the policies below were applied.
INSERT INTO storage.buckets (id, name, public)
VALUES ('antiquities_images', 'antiquities_images', true)
ON CONFLICT (id) DO NOTHING;


-- ─────────────────────────────────────────────
-- 3. ROW LEVEL SECURITY — Enable on all tables
-- ─────────────────────────────────────────────

ALTER TABLE public.inventory      ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.inquiries      ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.inquiry_items  ENABLE ROW LEVEL SECURITY;


-- ─────────────────────────────────────────────
-- 4. RLS POLICIES — inventory
-- ─────────────────────────────────────────────

-- Public can read only 'Available' items (the live brochure)
CREATE POLICY "Public can view available inventory"
  ON public.inventory
  FOR SELECT
  TO anon, authenticated
  USING (status = 'Available');

-- Authenticated admins can read ALL inventory (including Sold/Pending)
CREATE POLICY "Admins can view all inventory"
  ON public.inventory
  FOR SELECT
  TO authenticated
  USING (true);

-- Only authenticated users (admins) can insert new items
CREATE POLICY "Admins can insert inventory"
  ON public.inventory
  FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- Only authenticated users can update items (e.g. mark as Sold)
CREATE POLICY "Admins can update inventory"
  ON public.inventory
  FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Only authenticated users can delete items
CREATE POLICY "Admins can delete inventory"
  ON public.inventory
  FOR DELETE
  TO authenticated
  USING (true);


-- ─────────────────────────────────────────────
-- 5. RLS POLICIES — inquiries
-- ─────────────────────────────────────────────

-- Public (anonymous) clients can INSERT their own inquiry
CREATE POLICY "Public can submit inquiries"
  ON public.inquiries
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

-- Only authenticated admins can read inquiries
CREATE POLICY "Admins can view inquiries"
  ON public.inquiries
  FOR SELECT
  TO authenticated
  USING (true);

-- Only admins can update inquiry status
CREATE POLICY "Admins can update inquiries"
  ON public.inquiries
  FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);


-- ─────────────────────────────────────────────
-- 6. RLS POLICIES — inquiry_items
-- ─────────────────────────────────────────────

-- Public can insert items tied to their own inquiry
CREATE POLICY "Public can insert inquiry items"
  ON public.inquiry_items
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

-- Only admins can read which items were requested
CREATE POLICY "Admins can view inquiry items"
  ON public.inquiry_items
  FOR SELECT
  TO authenticated
  USING (true);


-- ─────────────────────────────────────────────
-- 7. STORAGE POLICIES — antiquities_images bucket
-- ─────────────────────────────────────────────

-- Public can view/read images (bucket is public, but explicit policy)
CREATE POLICY "Public can view images"
  ON storage.objects
  FOR SELECT
  TO anon, authenticated
  USING (bucket_id = 'antiquities_images');

-- Only authenticated admins can upload images
CREATE POLICY "Admins can upload images"
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'antiquities_images');

-- Only admins can delete images
CREATE POLICY "Admins can delete images"
  ON storage.objects
  FOR DELETE
  TO authenticated
  USING (bucket_id = 'antiquities_images');


-- ─────────────────────────────────────────────
-- 8. INDEXES for query performance
-- ─────────────────────────────────────────────

CREATE INDEX idx_inventory_status     ON public.inventory(status);
CREATE INDEX idx_inventory_created_at ON public.inventory(created_at DESC);
CREATE INDEX idx_inquiries_created_at ON public.inquiries(created_at DESC);
CREATE INDEX idx_inquiry_items_inquiry ON public.inquiry_items(inquiry_id);


-- ─────────────────────────────────────────────
-- Done! ✓ Schema is ready.
-- ─────────────────────────────────────────────
