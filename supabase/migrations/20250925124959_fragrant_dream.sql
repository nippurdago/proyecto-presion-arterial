/*
  # Create readings table for blood pressure monitoring

  1. New Tables
    - `readings`
      - `id` (uuid, primary key)
      - `user_id` (uuid, foreign key to auth.users)
      - `systolic` (integer, systolic blood pressure)
      - `diastolic` (integer, diastolic blood pressure)
      - `pulse` (integer, optional heart rate)
      - `notes` (text, optional user notes)
      - `category` (text, AHA blood pressure category)
      - `created_at` (timestamp with timezone)

  2. Security
    - Enable RLS on `readings` table
    - Add policies for authenticated users to manage their own readings
*/

CREATE TABLE IF NOT EXISTS readings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  systolic integer NOT NULL CHECK (systolic >= 50 AND systolic <= 300),
  diastolic integer NOT NULL CHECK (diastolic >= 30 AND diastolic <= 200),
  pulse integer CHECK (pulse >= 30 AND pulse <= 220),
  notes text DEFAULT '',
  category text NOT NULL,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE readings ENABLE ROW LEVEL SECURITY;

-- Policy for users to read their own readings
CREATE POLICY "Users can read own readings"
  ON readings
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- Policy for users to insert their own readings
CREATE POLICY "Users can insert own readings"
  ON readings
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Policy for users to update their own readings
CREATE POLICY "Users can update own readings"
  ON readings
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Policy for users to delete their own readings
CREATE POLICY "Users can delete own readings"
  ON readings
  FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Create index for better query performance
CREATE INDEX IF NOT EXISTS readings_user_id_created_at_idx 
  ON readings(user_id, created_at DESC);