-- Create function to update timestamps
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

-- Create enum for meditation types
CREATE TYPE public.meditation_type AS ENUM ('mindfulness', 'breathing', 'body_scan', 'loving_kindness', 'guided', 'unguided');

-- Add meditation_type and notes columns to meditation_sessions
ALTER TABLE public.meditation_sessions 
ADD COLUMN meditation_type public.meditation_type DEFAULT 'mindfulness',
ADD COLUMN notes TEXT,
ADD COLUMN guided_session_id UUID;

-- Create guided_sessions table
CREATE TABLE public.guided_sessions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  duration INTEGER NOT NULL,
  meditation_type public.meditation_type NOT NULL,
  audio_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on guided_sessions
ALTER TABLE public.guided_sessions ENABLE ROW LEVEL SECURITY;

-- Anyone can view guided sessions
CREATE POLICY "Guided sessions are viewable by everyone"
ON public.guided_sessions
FOR SELECT
USING (true);

-- Create goals table
CREATE TABLE public.user_goals (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  target_minutes_per_day INTEGER,
  target_days_per_week INTEGER,
  start_date DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on user_goals
ALTER TABLE public.user_goals ENABLE ROW LEVEL SECURITY;

-- Users can view their own goals
CREATE POLICY "Users can view their own goals"
ON public.user_goals
FOR SELECT
USING (auth.uid() = user_id);

-- Users can create their own goals
CREATE POLICY "Users can create their own goals"
ON public.user_goals
FOR INSERT
WITH CHECK (auth.uid() = user_id);

-- Users can update their own goals
CREATE POLICY "Users can update their own goals"
ON public.user_goals
FOR UPDATE
USING (auth.uid() = user_id);

-- Users can delete their own goals
CREATE POLICY "Users can delete their own goals"
ON public.user_goals
FOR DELETE
USING (auth.uid() = user_id);

-- Insert some default guided sessions
INSERT INTO public.guided_sessions (title, description, duration, meditation_type) VALUES
('5-Minute Mindfulness', 'A quick mindfulness practice to center yourself', 300, 'mindfulness'),
('10-Minute Breathing Exercise', 'Focus on your breath to calm your mind', 600, 'breathing'),
('15-Minute Body Scan', 'Progressive relaxation through body awareness', 900, 'body_scan'),
('20-Minute Loving-Kindness', 'Cultivate compassion for yourself and others', 1200, 'loving_kindness');

-- Add index for user goals
CREATE INDEX idx_user_goals_user_id ON public.user_goals(user_id);

-- Add trigger for user_goals updated_at
CREATE TRIGGER update_user_goals_updated_at
BEFORE UPDATE ON public.user_goals
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();