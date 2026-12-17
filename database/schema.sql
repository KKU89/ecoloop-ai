-- ============================================================================
-- EcoLoop AI – Database Schema & Row Level Security Policies
-- Platform: Supabase PostgreSQL
-- ============================================================================

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. PROFILES TABLE
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY,
    email TEXT NOT NULL UNIQUE,
    full_name TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin')),
    phone TEXT,
    address TEXT,
    avatar_url TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. RECYCLER PARTNERS TABLE
CREATE TABLE IF NOT EXISTS public.recycler_partners (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    contact_person TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT NOT NULL,
    address TEXT NOT NULL,
    city TEXT NOT NULL,
    state TEXT,
    license_number TEXT NOT NULL,
    capabilities JSONB DEFAULT '["Laptops", "Smartphones", "Batteries", "PCBs", "Appliances"]'::jsonb,
    rating NUMERIC(3, 2) DEFAULT 4.8,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. DEVICES TABLE
CREATE TABLE IF NOT EXISTS public.devices (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    device_code TEXT UNIQUE NOT NULL,
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    image_url TEXT,
    device_category TEXT NOT NULL,
    device_type TEXT NOT NULL,
    brand_model TEXT,
    physical_condition TEXT NOT NULL,
    reuse_recommendation TEXT,
    repair_recommendation TEXT,
    recycling_recommendation TEXT,
    confidence_score NUMERIC(5, 2) DEFAULT 90.0,
    current_status TEXT NOT NULL DEFAULT 'Registered' CHECK (
        current_status IN (
            'Registered',
            'AI Analysed',
            'Pickup Requested',
            'Collected',
            'At Recycling Centre',
            'Under Processing',
            'Recycled',
            'Reused'
        )
    ),
    qr_code_url TEXT,
    estimated_co2_saved_kg NUMERIC(8, 2) DEFAULT 12.5,
    estimated_material_value NUMERIC(8, 2) DEFAULT 25.0,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. PICKUP REQUESTS TABLE
CREATE TABLE IF NOT EXISTS public.pickup_requests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    request_code TEXT UNIQUE NOT NULL,
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    device_id UUID REFERENCES public.devices(id) ON DELETE CASCADE,
    pickup_address TEXT NOT NULL,
    contact_phone TEXT NOT NULL,
    preferred_date DATE NOT NULL,
    preferred_time_slot TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'Requested' CHECK (
        status IN (
            'Requested',
            'Scheduled',
            'In Transit',
            'Collected',
            'Delivered',
            'Cancelled'
        )
    ),
    assigned_recycler_id UUID REFERENCES public.recycler_partners(id) ON DELETE SET NULL,
    special_instructions TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. TRACKING EVENTS TABLE
CREATE TABLE IF NOT EXISTS public.tracking_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    device_id UUID REFERENCES public.devices(id) ON DELETE CASCADE,
    status TEXT NOT NULL,
    location TEXT NOT NULL,
    notes TEXT,
    actor_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    event_time TIMESTAMPTZ DEFAULT NOW(),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. RECYCLER ASSIGNMENTS TABLE
CREATE TABLE IF NOT EXISTS public.recycler_assignments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    pickup_id UUID REFERENCES public.pickup_requests(id) ON DELETE CASCADE,
    recycler_id UUID REFERENCES public.recycler_partners(id) ON DELETE CASCADE,
    status TEXT NOT NULL DEFAULT 'Assigned' CHECK (
        status IN ('Assigned', 'Accepted', 'En Route', 'Completed', 'Declined')
    ),
    assigned_at TIMESTAMPTZ DEFAULT NOW(),
    completed_at TIMESTAMPTZ,
    notes TEXT
);

-- 7. RECYCLING CERTIFICATES TABLE
CREATE TABLE IF NOT EXISTS public.recycling_certificates (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    certificate_code TEXT UNIQUE NOT NULL,
    device_id UUID REFERENCES public.devices(id) ON DELETE CASCADE,
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    recycler_id UUID REFERENCES public.recycler_partners(id) ON DELETE SET NULL,
    co2_reduction_kg NUMERIC(8, 2) NOT NULL DEFAULT 15.0,
    metals_recovered_g NUMERIC(8, 2) NOT NULL DEFAULT 450.0,
    issued_date TIMESTAMPTZ DEFAULT NOW(),
    verification_hash TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================================================

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.recycler_partners ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.devices ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pickup_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tracking_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.recycler_assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.recycling_certificates ENABLE ROW LEVEL SECURITY;

-- Helper function: Is current user an Admin?
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'admin'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Profiles: Users can view & edit their own profile; Admins can view/edit all.
CREATE POLICY "Users can view own profile"
    ON public.profiles FOR SELECT
    USING (auth.uid() = id OR public.is_admin());

CREATE POLICY "Users can update own profile"
    ON public.profiles FOR UPDATE
    USING (auth.uid() = id OR public.is_admin());

CREATE POLICY "Admins full access on profiles"
    ON public.profiles FOR ALL
    USING (public.is_admin());

-- Devices: Users can select/insert/update own devices; Admins have full access.
CREATE POLICY "Users can view own devices"
    ON public.devices FOR SELECT
    USING (auth.uid() = user_id OR public.is_admin());

CREATE POLICY "Users can insert own devices"
    ON public.devices FOR INSERT
    WITH CHECK (auth.uid() = user_id OR public.is_admin());

CREATE POLICY "Users can update own devices"
    ON public.devices FOR UPDATE
    USING (auth.uid() = user_id OR public.is_admin());

CREATE POLICY "Admins full access on devices"
    ON public.devices FOR ALL
    USING (public.is_admin());

-- Pickup Requests: Users can view/create own pickups; Admins full access.
CREATE POLICY "Users can view own pickups"
    ON public.pickup_requests FOR SELECT
    USING (auth.uid() = user_id OR public.is_admin());

CREATE POLICY "Users can insert own pickups"
    ON public.pickup_requests FOR INSERT
    WITH CHECK (auth.uid() = user_id OR public.is_admin());

CREATE POLICY "Users can update own pickups"
    ON public.pickup_requests FOR UPDATE
    USING (auth.uid() = user_id OR public.is_admin());

CREATE POLICY "Admins full access on pickups"
    ON public.pickup_requests FOR ALL
    USING (public.is_admin());

-- Tracking Events: Visible if user owns the device, or is admin, or public tracking with code
CREATE POLICY "Users can view tracking events for their devices"
    ON public.tracking_events FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM public.devices
            WHERE devices.id = tracking_events.device_id
            AND (devices.user_id = auth.uid() OR public.is_admin())
        )
    );

CREATE POLICY "Admins can insert tracking events"
    ON public.tracking_events FOR INSERT
    WITH CHECK (public.is_admin() OR auth.uid() IS NOT NULL);

-- Recycler Partners: Visible to authenticated users, managed by Admins
CREATE POLICY "Authenticated users view recyclers"
    ON public.recycler_partners FOR SELECT
    USING (auth.role() = 'authenticated');

CREATE POLICY "Admins manage recyclers"
    ON public.recycler_partners FOR ALL
    USING (public.is_admin());

-- Recycler Assignments: Admin managed
CREATE POLICY "Admins manage assignments"
    ON public.recycler_assignments FOR ALL
    USING (public.is_admin());

-- Certificates: Users view own certificates; Admins manage
CREATE POLICY "Users view own certificates"
    ON public.recycling_certificates FOR SELECT
    USING (auth.uid() = user_id OR public.is_admin());

CREATE POLICY "Admins manage certificates"
    ON public.recycling_certificates FOR ALL
    USING (public.is_admin());

-- ============================================================================
-- INITIAL SEED DATA (For Recyclers and Default Impact Metrics)
-- ============================================================================

INSERT INTO public.recycler_partners (name, contact_person, email, phone, address, city, state, license_number, capabilities, rating)
VALUES
    ('GreenCycle Technologies Ltd', 'Sarah Jenkins', 'sarah@greencylce.org', '+1-800-473-3629', '142 Circular Way, CleanTech Zone', 'Austin', 'TX', 'EPA-TX-2024-9981', '["Smartphones", "Laptops", "Tablets", "PCBs"]'::jsonb, 4.95),
    ('EcoMetals Refining & Extraction', 'David Kumar', 'david.k@ecometals.io', '+1-888-326-6382', '88 Industry Blvd, Green Hub', 'San Jose', 'CA', 'CAL-EPA-WM-5021', '["Batteries", "Motherboards", "Gold/Copper Reclamation"]'::jsonb, 4.88),
    ('ReLoop E-Waste Solutions', 'Elena Rostova', 'elena@reloop-solutions.com', '+1-855-735-6677', '500 Sustainability Parkway', 'Chicago', 'IL', 'IL-RCR-2023-4100', '["Monitors", "Appliances", "Telecom Hardware", "Cables"]'::jsonb, 4.79)
ON CONFLICT DO NOTHING;
