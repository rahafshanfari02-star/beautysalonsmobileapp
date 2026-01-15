import 'react-native-url-polyfill/auto'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { createClient, processLock } from '@supabase/supabase-js'

export const supabase = createClient(
  "https://unjgonchaonqwwplbquy.supabase.co",
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVuamdvbmNoYW9ucXd3cGxicXV5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjI3ODQ0MDAsImV4cCI6MjA3ODM2MDQwMH0.T5kbn2OhIGpvgywKtHYcvpJKkoaBDChdG1avskWm99Y",
  {
    auth: {
      storage: AsyncStorage,
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: false,
      lock: processLock,
    },
  })
        