import csv
import random
from datetime import datetime, timedelta
from pathlib import Path

# Seed for reproducibility
random.seed(42)

platforms = ["Twitter", "Reddit", "Instagram", "LinkedIn", "YouTube", "Facebook"]
genders = ["Female", "Male", "Non-Binary", "Prefer not to say"]
locations = [
    "Delhi, India", "Mumbai, India", "Bengaluru, India", "Hyderabad, India", "Pune, India",
    "New York, USA", "San Francisco, USA", "London, UK", "Toronto, Canada", "Berlin, Germany",
    "Tokyo, Japan", "Sydney, Australia"
]

# Curated synthetic social media conversation posts with genuine sentiment and thematic clusters
posts = [
    # Topic 1: Customer Support & Service
    ("Customer support resolved my billing issue in under 5 minutes! Super polite and efficient service @support.", "Positive", "Customer Support"),
    ("Waited on call for 45 minutes and the agent abruptly hung up. Worst customer service ever encountered!", "Negative", "Customer Support"),
    ("Reachable customer care team, answered my questions about the return policy accurately.", "Positive", "Customer Support"),
    ("Sent three emails to support regarding my account lockout and haven't received a single reply. Unacceptable.", "Negative", "Customer Support"),
    ("Just spoke with the helpdesk agent, they said a ticket has been opened for tracking.", "Neutral", "Customer Support"),
    ("Big shoutout to the social support team for helping me restore access so quickly! Truly lifesavers.", "Positive", "Customer Support"),
    ("Customer service was completely clueless about their own return policy. Total waste of my afternoon.", "Negative", "Customer Support"),
    ("The chat support bot asked me to verify my phone number before connecting to an advisor.", "Neutral", "Customer Support"),
    ("Incredible customer care! Not only did they fix the error, they gave me a courtesy credit.", "Positive", "Customer Support"),
    ("Automated phone tree kept looping me back to the main menu without transferring to a human.", "Negative", "Customer Support"),
    ("Support team responded that office hours are 9 AM to 6 PM Monday to Friday.", "Neutral", "Customer Support"),
    ("Prompt and courteous resolution by the support specialist today. Very satisfied with the outcome.", "Positive", "Customer Support"),

    # Topic 2: Product Quality & Hardware UX
    ("The build quality of this new phone is spectacular! Premium matte finish and feels sturdy in hand.", "Positive", "Product Quality"),
    ("Extremely flimsy materials used for the casing. Started creaking after just two weeks of light use.", "Negative", "Product Quality"),
    ("The OLED display is crisp, vibrant, and battery life easily lasts a day and a half.", "Positive", "Product Quality"),
    ("Disappointed with the camera sensor in low light. Grainy photos and slow autofocus.", "Negative", "Product Quality"),
    ("The package includes a USB-C charging cable, warranty card, and quick start guide.", "Neutral", "Product Quality"),
    ("Hands down the most comfortable wireless headphones I have ever worn. Noise cancellation is magic!", "Positive", "Product Quality"),
    ("The hinge broke on day three. Very poor durability for a product advertised as rugged.", "Negative", "Product Quality"),
    ("The device weighs 185 grams and comes with a 5000 mAh internal battery.", "Neutral", "Product Quality"),
    ("Sleek minimalist industrial design. Looks stunning on my work desk and setup.", "Positive", "Product Quality"),
    ("Buttons are loose and feel cheap. Definitely not worth the flagship price tag.", "Negative", "Product Quality"),
    ("Color options available in the retail store are Midnight Black, Ice Silver, and Ocean Teal.", "Neutral", "Product Quality"),
    ("Remarkable ergonomics and buttery smooth 120Hz refresh rate. Exceeded all my expectations!", "Positive", "Product Quality"),

    # Topic 3: App Performance, Bugs & Updates
    ("The new v4.2 update made the interface so snappy and responsive! Love the redesign #TechUpdate", "Positive", "App Performance"),
    ("The latest app update crashes immediately upon login on Android 14. Completely broken and unusable!", "Negative", "App Performance"),
    ("Search filters are much faster now, saves me so much time browsing items.", "Positive", "App Performance"),
    ("Severe memory leak in the desktop version. Freezes my laptop whenever I open two tabs.", "Negative", "App Performance"),
    ("The application was updated to version 3.8.1 this morning with security patches.", "Neutral", "App Performance"),
    ("Dark mode looks gorgeous and the offline synchronization works like a charm. Well done devs!", "Positive", "App Performance"),
    ("Constant network timeout errors and buggy push notifications. Please roll back this update.", "Negative", "App Performance"),
    ("App permissions requested are camera, microphone, and approximate location access.", "Neutral", "App Performance"),
    ("Zero lag even when processing huge files. Such a massive performance improvement over last year.", "Positive", "App Performance"),
    ("Battery drain is insane after the background sync feature was introduced. Lost 40% in two hours.", "Negative", "App Performance"),
    ("The system requires a restart to finish installing the new desktop software build.", "Neutral", "App Performance"),
    ("Smooth transition animations and instant loading times. Really enjoying the new layout!", "Positive", "App Performance"),

    # Topic 4: Delivery, Logistics & Fulfillment
    ("Ordered yesterday evening and it arrived at my doorstep by 10 AM today! Incredible delivery speed.", "Positive", "Delivery & Logistics"),
    ("Package was delivered completely crushed and soaked in rain. Items inside were ruined.", "Negative", "Delivery & Logistics"),
    ("Driver was courteous, called before arriving, and placed the parcel safely at the door.", "Positive", "Delivery & Logistics"),
    ("Tracking status hasn't moved from 'Dispatched' in over 10 days. Courier has zero accountability.", "Negative", "Delivery & Logistics"),
    ("The package was shipped via standard logistics carrier with tracking number TRK994821.", "Neutral", "Delivery & Logistics"),
    ("Eco-friendly recyclable packaging and bubble-wrap kept everything completely intact. 10/10 fulfillment.", "Positive", "Delivery & Logistics"),
    ("Driver claimed 'Address not found' without even calling or attempting delivery. Terrible delivery partner.", "Negative", "Delivery & Logistics"),
    ("Estimated arrival date according to the logistics portal is Thursday before 8 PM.", "Neutral", "Delivery & Logistics"),
    ("Arrived two days ahead of schedule, perfectly packed with invoice attached.", "Positive", "Delivery & Logistics"),
    ("Still waiting for my package that was promised for delivery last Friday. Misleading delivery estimates.", "Negative", "Delivery & Logistics"),
    ("Delivery window specified on the tracking slip is between 2 PM and 5 PM.", "Neutral", "Delivery & Logistics"),
    ("Super reliable delivery! The real-time live map tracking gave me complete peace of mind.", "Positive", "Delivery & Logistics"),

    # Topic 5: Pricing, Billing & Subscription
    ("The annual student discount makes this software an absolute bargain for the value it delivers!", "Positive", "Pricing & Value"),
    ("Sneaky auto-renewal charged my card without any prior email notice or notification. Demanding refund!", "Negative", "Pricing & Value"),
    ("Very transparent tier pricing with no hidden fees or surprise usage charges. Highly appreciate that.", "Positive", "Pricing & Value"),
    ("Price increased by 35% without adding any noticeable new features. Time to cancel my subscription.", "Negative", "Pricing & Value"),
    ("Monthly subscription costs $14.99 while the annual plan is billed at $119 per year.", "Neutral", "Pricing & Value"),
    ("Great return on investment. The productivity gains easily offset the software license cost.", "Positive", "Pricing & Value"),
    ("They charge an exorbitant cancellation fee if you exit the annual plan early. Predatory billing practices.", "Negative", "Pricing & Value"),
    ("Invoices are available for download in PDF format under the Account Settings billing section.", "Neutral", "Pricing & Value"),
    ("Free trial allowed me to thoroughly test all premium features before committing to payment.", "Positive", "Pricing & Value"),
    ("Hidden transaction fees added at checkout that were never mentioned earlier. Very deceitful.", "Negative", "Pricing & Value"),
    ("The service offers payment via Credit Card, PayPal, Apple Pay, and Net Banking.", "Neutral", "Pricing & Value"),
    ("Exceptional value for small businesses and independent creators alike. Worth every single penny!", "Positive", "Pricing & Value")
]

# Generate 150 diverse rows by expanding with realistic variations and demographics
base_date = datetime.now() - timedelta(days=60)
dataset_rows = []

for i in range(150):
    post_item = posts[i % len(posts)]
    text = post_item[0]
    true_sentiment = post_item[1]
    
    # Slight text variation for natural diversity
    prefix = ""
    if i >= len(posts):
        prefixes = ["Honestly, ", "Update: ", "My thoughts: ", "Just wanted to say: ", "Review: ", "Feedback: "]
        text = random.choice(prefixes) + text
        
    platform = random.choice(platforms)
    
    # Simulate realistic demographic missingness (5% missing demographic data to demonstrate real-world handling)
    if random.random() < 0.08:
        age = ""
    else:
        # Realistic age distribution (peaks in 18-35 range for social media)
        age = random.choices(
            [16, 17, 19, 21, 23, 24, 26, 28, 31, 33, 38, 42, 47, 52, 58, 64],
            weights=[3, 4, 12, 14, 15, 14, 12, 10, 8, 7, 5, 4, 3, 2, 1, 1]
        )[0]
        
    if random.random() < 0.06:
        gender = ""
    else:
        gender = random.choices(genders, weights=[44, 46, 6, 4])[0]
        
    if random.random() < 0.07:
        location = ""
    else:
        location = random.choice(locations)
        
    post_time = base_date + timedelta(days=random.randint(0, 59), hours=random.randint(0, 23), minutes=random.randint(0, 59))
    timestamp = post_time.strftime("%Y-%m-%d %H:%M:%S")
    
    dataset_rows.append({
        "text": text,
        "platform": platform,
        "age": age,
        "gender": gender,
        "location": location,
        "timestamp": timestamp,
        "true_sentiment": true_sentiment
    })

# Write to CSV in backend/data and root data directory
out_dir = Path(__file__).resolve().parent
csv_path = out_dir / "sample_social_pulse_dataset.csv"

fieldnames = ["text", "platform", "age", "gender", "location", "timestamp", "true_sentiment"]

with open(csv_path, mode="w", newline="", encoding="utf-8") as f:
    writer = csv.DictWriter(f, fieldnames=fieldnames)
    writer.writeheader()
    writer.writerows(dataset_rows)

print(f"Generated {len(dataset_rows)} synthetic records at {csv_path}")
