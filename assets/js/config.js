/* إعدادات قاعدة البيانات (Supabase).
   المفتاح ده مفتاح عام (anon) ومكتوب عشان المتصفح يقدر يقرأ ويضيف إعلانات.
   الحماية على مستوى قاعدة البيانات نفسها (RLS). متحطش هنا أي مفتاح service_role. */
window.SUPABASE_CONFIG = {
  url: "https://pbtdyzkjlmugpzlpvgkm.supabase.co",      /* مثال: https://xxxxxxxx.supabase.co */
  anonKey: "sb_publishable_JsZZqpxbWS3M1ffVwakLvg_hdCPK19M"   /* المفتاح العام anon */
};
