NEWS POSTER STUDIO — VERSION 1.1
=================================

আপডেট:
1. নতুন Blue & White template ব্যবহার করা হয়েছে।
2. নিউজের জন্য শুধু উপরের একটি বড় photo area আছে।
3. News photo, logo এবং sponsor image—প্রতিটি আপলোডের পর Crop / Resize editor আসবে।
4. Zoom এবং horizontal/vertical position ঠিক করা যাবে।
5. "পুরো ছবি দেখান" চালু করলে crop না করে পুরো ছবি fit হবে।
6. তারিখ headline-এর উপরে ডান পাশে থাকবে।
7. Location mark/label বাদ দেওয়া হয়েছে।

চালানোর নিয়ম:
1. ZIP Extract করুন।
2. index.html ব্রাউজারে খুলুন।
3. ছবি আপলোড করলে Crop / Resize window আসবে।
4. ছবি ঠিক করে "ছবি ব্যবহার করুন" চাপুন।
5. Headline লিখুন এবং PNG ডাউনলোড করুন।

ফাইল:
- index.html
- style.css
- app.js
- assets/news-template.png

Backend/Firebase প্রয়োজন নেই। ছবি আপনার ব্রাউজারেই প্রসেস হয়।
বাংলা ফন্টের জন্য Noto Sans Bengali অনলাইনে লোড হয়; ইন্টারনেট না থাকলে
ডিভাইসের fallback বাংলা ফন্ট ব্যবহৃত হবে।

BUG FIX v1.2:
Crop apply করার সময় target slot key modal বন্ধ হওয়ার আগে সংরক্ষণ করা হয়েছে। এখন crop করা News Photo, Logo এবং Sponsor image ঠিকভাবে preview-তে দেখাবে এবং একই slot-এ নতুন ছবি দিলে আগেরটি replace হবে।


UPDATE v1.3:
- Crop editor-এ দুই আঙুল দিয়ে pinch করলে zoom in/out হবে।
- এক আঙুল দিয়ে drag করলে ছবির position সরানো যাবে।
- পোস্টারের মূল canvas/background এখন সবসময় সাদা দিয়ে শুরু হবে।
- আপলোড করা ছবির ভেতরের background remove করা হবে না; শুধু পোস্টারের ফাঁকা/transparent অংশ সাদা থাকবে।

UPDATE v1.4 — PREVIEW GAP FIX:
News photo crop ratio and visible photo panel are now aligned to the template's exact upper photo area. The original blue separator strip is restored above the white headline panel, preventing the leftover image strip/uneven gap seen in the preview.

UPDATE v1.5 — PHOTO PANEL ALIGNMENT:
The previous fix used incorrect source coordinates for the separator strip. This version uses the original template pixel coordinates (1229x1536), sets the photo crop area to 1122x790, and restores the separator from the actual blue/white divider region. This removes the old sample-photo strip at the photo/headline boundary.
