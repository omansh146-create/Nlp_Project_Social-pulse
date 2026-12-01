import csv
import random
from datetime import datetime, timedelta
from pathlib import Path

random.seed(101)

platforms = ["Twitter", "Reddit", "Instagram", "LinkedIn", "YouTube", "Facebook", "Threads"]
genders = ["Female", "Male", "Non-Binary", "Prefer not to say"]
locations = [
    "Delhi, India", "Mumbai, India", "Bengaluru, India", "Hyderabad, India", "Chennai, India", "Pune, India",
    "New York, USA", "San Francisco, USA", "London, UK", "Singapore", "Berlin, Germany", "Tokyo, Japan"
]

reviews = [
    # Positive
    ("The AI camera features on this smartphone take professional-level portrait shots! #TechReview", "Positive"),
    ("Battery life easily lasted 40 hours on a single charge during my weekend trip. Super impressed!", "Positive"),
    ("Customer support replaced my defective charger within 24 hours with zero hassle.", "Positive"),
    ("Buttery smooth 144Hz display and ultra-fast app switching. Worth every rupee spent.", "Positive"),
    ("Best noise-cancelling earbuds on the market. Blocks out all subway noise completely.", "Positive"),
    ("The lightweight laptop design and magnetic keyboard attachment are brilliant for students.", "Positive"),
    ("Super fast shipping! Ordered on Monday afternoon and arrived Tuesday morning.", "Positive"),
    ("Transparent warranty coverage and polite helpline staff. Highly recommend this brand.", "Positive"),
    ("The dark mode interface update is sleek, modern, and noticeably speeds up loading times.", "Positive"),
    ("Top notch build quality with aerospace aluminum. Feels sturdy yet featherlight in hand.", "Positive"),
    ("The student discount saved me 25% on annual software renewal. Great value!", "Positive"),
    ("Remarkable ergonomics. My wrists no longer ache after long 8-hour coding sessions.", "Positive"),
    ("Crystal clear microphone quality during Zoom calls. Background noise suppression is pure magic.", "Positive"),
    ("Packaging was eco-friendly and fully biodegradable. Love seeing brands prioritize sustainability.", "Positive"),
    ("Effortless Bluetooth pairing across both my laptop and phone simultaneously.", "Positive"),

    # Negative
    ("Severe overheating issues while charging. The back panel gets dangerously hot to touch!", "Negative"),
    ("Worst customer service experience ever. Kept on hold for 50 minutes before being disconnected.", "Negative"),
    ("The touch screen became completely unresponsive after the latest firmware patch. Unusable!", "Negative"),
    ("Battery drains from 100% to 20% in just 3 hours of light browsing. Extremely disappointed.", "Negative"),
    ("Cheap plastic casing started creaking and showing scratches within the first week of usage.", "Negative"),
    ("Terrible courier partner. Package arrived soaking wet with the outer box badly torn.", "Negative"),
    ("Hidden subscription fees charged without prior notification. Demanding an immediate refund!", "Negative"),
    ("Bluetooth disconnects every 10 minutes during workout sessions. Completely frustrating.", "Negative"),
    ("Microphone sounds muffled and robotic during video conferences. Regret buying this device.", "Negative"),
    ("Misleading advertising! The camera lacks optical stabilization despite marketing claims.", "Negative"),
    ("App crashes every time I try to export high-resolution video files. Total waste of money.", "Negative"),
    ("Horrible return policy. They charge a 20% restocking fee even for unopened products.", "Negative"),
    ("Hinge mechanism broke after two weeks of normal use. Substandard durability.", "Negative"),
    ("Frequent Wi-Fi dropouts requiring a manual system reboot every few hours. Avoid this model.", "Negative"),
    ("Pricing increased by 30% with zero new features added. Canceling my membership today.", "Negative"),

    # Neutral
    ("The package contains a charging brick, Type-C cable, and a multi-language quick start guide.", "Neutral"),
    ("The software update requires 2.4 GB of free storage and a Wi-Fi connection to download.", "Neutral"),
    ("Standard retail warranty covers hardware defects for a duration of 12 months from purchase.", "Neutral"),
    ("The device dimensions are 152mm by 72mm and weighs approximately 178 grams.", "Neutral"),
    ("Customer service helpline operates Monday through Friday between 9 AM and 6 PM IST.", "Neutral"),
    ("Tracking number shows the courier has received electronic shipping information.", "Neutral"),
    ("Color variants offered in stores include Space Gray, Pearl White, and Deep Navy.", "Neutral"),
    ("The tablet features two stereo speakers located on the bottom edge beside the USB port.", "Neutral"),
    ("Meeting with the technical advisor is scheduled for tomorrow at 3:30 PM.", "Neutral"),
    ("The subscription plan renews automatically on the first day of each calendar month.", "Neutral")
]

base_date = datetime.now() - timedelta(days=90)
rows = []

for i in range(200):
    text, true_sent = reviews[i % len(reviews)]
    if i >= len(reviews):
        prefixes = ["My honest review: ", "Update after 1 month: ", "Just tested this: ", "Feedback note: "]
        text = random.choice(prefixes) + text
        
    platform = random.choice(platforms)
    
    # 5% realistic missing values
    age = "" if random.random() < 0.06 else random.randint(18, 62)
    gender = "" if random.random() < 0.05 else random.choice(genders)
    location = "" if random.random() < 0.05 else random.choice(locations)
    
    post_date = base_date + timedelta(days=random.randint(0, 89), hours=random.randint(0, 23), minutes=random.randint(0, 59))
    timestamp = post_date.strftime("%Y-%m-%d %H:%M:%S")
    
    rows.append({
        "text": text,
        "platform": platform,
        "age": age,
        "gender": gender,
        "location": location,
        "timestamp": timestamp,
        "true_sentiment": true_sent
    })

fieldnames = ["text", "platform", "age", "gender", "location", "timestamp", "true_sentiment"]

# Save to sample_data
out_file1 = Path(__file__).resolve().parent.parent / "sample_data" / "tech_gadget_social_pulse.csv"
with open(out_file1, "w", newline="", encoding="utf-8") as f:
    writer = csv.DictWriter(f, fieldnames=fieldnames)
    writer.writeheader()
    writer.writerows(rows)

# Save to frontend/public
out_file2 = Path(__file__).resolve().parent.parent / "frontend" / "public" / "tech_gadget_social_pulse.csv"
with open(out_file2, "w", newline="", encoding="utf-8") as f:
    writer = csv.DictWriter(f, fieldnames=fieldnames)
    writer.writeheader()
    writer.writerows(rows)

print(f"Generated 200 records in {out_file1.name}")
