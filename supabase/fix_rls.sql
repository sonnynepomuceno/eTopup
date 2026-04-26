-- =================================================================
-- FIX: RLS infinite recursion on profiles table
-- Run this in Supabase SQL Editor to fix the issue
-- =================================================================

-- Step 1: Create a SECURITY DEFINER function that bypasses RLS to check admin role
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'admin'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER STABLE;

-- Step 2: Drop the broken policies
DROP POLICY IF EXISTS "Admins read all profiles" ON public.profiles;
DROP POLICY IF EXISTS "Admin manage games" ON public.games;
DROP POLICY IF EXISTS "Admin manage products" ON public.products;
DROP POLICY IF EXISTS "Admins manage orders" ON public.orders;
DROP POLICY IF EXISTS "Admins manage points" ON public.points_transactions;

-- Step 3: Recreate policies using the is_admin() function (no recursion)
CREATE POLICY "Admins read all profiles" ON public.profiles
  FOR SELECT USING (public.is_admin());

CREATE POLICY "Admin manage games" ON public.games
  FOR ALL USING (public.is_admin());

CREATE POLICY "Admin manage products" ON public.products
  FOR ALL USING (public.is_admin());

CREATE POLICY "Admins manage orders" ON public.orders
  FOR ALL USING (public.is_admin());

CREATE POLICY "Admins manage points" ON public.points_transactions
  FOR ALL USING (public.is_admin());
