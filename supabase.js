require("dotenv").config();
const { createClient } = require("@supabase/supabase-js");

const supabaseUrl = process.env.SUPABASE_URL || "https://your-project-id.supabase.co";
const supabaseAnonKey = process.env.SUPABASE_KEY || "your-anon-key-here";

const supabase = createClient(supabaseUrl, supabaseAnonKey);

module.exports = supabase;
