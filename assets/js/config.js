/* إعدادات قاعدة البيانات (Supabase).
   المفتاح ده مفتاح عام (anon) ومكتوب عشان المتصفح يقدر يقرأ ويضيف إعلانات.
   الحماية على مستوى قاعدة البيانات نفسها (RLS). متحطش هنا أي مفتاح service_role. */
window.SUPABASE_CONFIG = {
  url: "",      /* مثال: https://xxxxxxxx.supabase.co */
  anonKey: ""   /* المفتاح العام anon */
};
