/*
  # Chess Opening Lines Database

  1. New Tables
    - `chess_lines`
      - `id` (uuid, primary key) - Unique identifier for each line
      - `name` (text) - Name of the variation (e.g., "Tal Variation")
      - `opening_name` (text) - Name of the opening (e.g., "Sicilian Scheveningen")
      - `moves` (text[]) - Array of moves in algebraic notation
      - `description` (text, nullable) - Optional description of the line
      - `created_at` (timestamptz) - Timestamp of creation

  2. Security
    - Enable RLS on `chess_lines` table
    - Add policy for public read access (study tool is public)
*/

CREATE TABLE IF NOT EXISTS chess_lines (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  opening_name text NOT NULL,
  moves text[] NOT NULL,
  description text,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE chess_lines ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read chess lines"
  ON chess_lines
  FOR SELECT
  USING (true);