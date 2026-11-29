// Offline location lookup: nearest major city to the GPS point, with its district, state and
// the language we should start in. No map API or key needed.
const CITIES = [
  ['Bengaluru', 12.9716, 77.5946, 'Bengaluru Urban', 'Karnataka', 'kn'],
  ['Mysuru', 12.2958, 76.6394, 'Mysuru', 'Karnataka', 'kn'],
  ['Mangaluru', 12.9141, 74.856, 'Dakshina Kannada', 'Karnataka', 'kn'],
  ['Hubballi', 15.3647, 75.124, 'Dharwad', 'Karnataka', 'kn'],
  ['Belagavi', 15.8497, 74.4977, 'Belagavi', 'Karnataka', 'kn'],
  ['Kalaburagi', 17.3297, 76.8343, 'Kalaburagi', 'Karnataka', 'kn'],
  ['Davanagere', 14.4644, 75.9218, 'Davanagere', 'Karnataka', 'kn'],
  ['New Delhi', 28.6139, 77.209, 'New Delhi', 'Delhi', 'hi'],
  ['Noida', 28.5355, 77.391, 'Gautam Buddh Nagar', 'Uttar Pradesh', 'hi'],
  ['Lucknow', 26.8467, 80.9462, 'Lucknow', 'Uttar Pradesh', 'hi'],
  ['Kanpur', 26.4499, 80.3319, 'Kanpur Nagar', 'Uttar Pradesh', 'hi'],
  ['Varanasi', 25.3176, 82.9739, 'Varanasi', 'Uttar Pradesh', 'hi'],
  ['Prayagraj', 25.4358, 81.8463, 'Prayagraj', 'Uttar Pradesh', 'hi'],
  ['Agra', 27.1767, 78.0081, 'Agra', 'Uttar Pradesh', 'hi'],
  ['Gorakhpur', 26.7606, 83.3732, 'Gorakhpur', 'Uttar Pradesh', 'hi'],
  ['Patna', 25.5941, 85.1376, 'Patna', 'Bihar', 'hi'],
  ['Gaya', 24.7914, 85.0002, 'Gaya', 'Bihar', 'hi'],
  ['Muzaffarpur', 26.1209, 85.3647, 'Muzaffarpur', 'Bihar', 'hi'],
  ['Ranchi', 23.3441, 85.3096, 'Ranchi', 'Jharkhand', 'hi'],
  ['Bhopal', 23.2599, 77.4126, 'Bhopal', 'Madhya Pradesh', 'hi'],
  ['Indore', 22.7196, 75.8577, 'Indore', 'Madhya Pradesh', 'hi'],
  ['Jaipur', 26.9124, 75.7873, 'Jaipur', 'Rajasthan', 'hi'],
  ['Jodhpur', 26.2389, 73.0243, 'Jodhpur', 'Rajasthan', 'hi'],
  ['Chandigarh', 30.7333, 76.7794, 'Chandigarh', 'Chandigarh', 'hi'],
  ['Dehradun', 30.3165, 78.0322, 'Dehradun', 'Uttarakhand', 'hi'],
  ['Raipur', 21.2514, 81.6296, 'Raipur', 'Chhattisgarh', 'hi'],
  ['Shimla', 31.1048, 77.1734, 'Shimla', 'Himachal Pradesh', 'hi'],
  ['Mumbai', 19.076, 72.8777, 'Mumbai', 'Maharashtra', 'mr'],
  ['Pune', 18.5204, 73.8567, 'Pune', 'Maharashtra', 'mr'],
  ['Nagpur', 21.1458, 79.0882, 'Nagpur', 'Maharashtra', 'mr'],
  ['Nashik', 19.9975, 73.7898, 'Nashik', 'Maharashtra', 'mr'],
  ['Chhatrapati Sambhajinagar', 19.8762, 75.3433, 'Chhatrapati Sambhajinagar', 'Maharashtra', 'mr'],
  ['Kolhapur', 16.705, 74.2433, 'Kolhapur', 'Maharashtra', 'mr'],
  ['Hyderabad', 17.385, 78.4867, 'Hyderabad', 'Telangana', 'te'],
  ['Warangal', 17.9689, 79.5941, 'Hanamkonda', 'Telangana', 'te'],
  ['Vijayawada', 16.5062, 80.648, 'NTR', 'Andhra Pradesh', 'te'],
  ['Visakhapatnam', 17.6868, 83.2185, 'Visakhapatnam', 'Andhra Pradesh', 'te'],
  ['Tirupati', 13.6288, 79.4192, 'Tirupati', 'Andhra Pradesh', 'te'],
  ['Chennai', 13.0827, 80.2707, 'Chennai', 'Tamil Nadu', 'ta'],
  ['Madurai', 9.9252, 78.1198, 'Madurai', 'Tamil Nadu', 'ta'],
  ['Coimbatore', 11.0168, 76.9558, 'Coimbatore', 'Tamil Nadu', 'ta'],
  ['Tiruchirappalli', 10.7905, 78.7047, 'Tiruchirappalli', 'Tamil Nadu', 'ta'],
  ['Salem', 11.6643, 78.146, 'Salem', 'Tamil Nadu', 'ta'],
  ['Kolkata', 22.5726, 88.3639, 'Kolkata', 'West Bengal', 'bn'],
  ['Howrah', 22.5958, 88.2636, 'Howrah', 'West Bengal', 'bn'],
  ['Durgapur', 23.5204, 87.3119, 'Paschim Bardhaman', 'West Bengal', 'bn'],
  ['Siliguri', 26.7271, 88.3953, 'Darjeeling', 'West Bengal', 'bn'],
  ['Agartala', 23.8315, 91.2868, 'West Tripura', 'Tripura', 'bn'],
  ['Ahmedabad', 23.0225, 72.5714, 'Ahmedabad', 'Gujarat', 'hi'],
  ['Kochi', 9.9312, 76.2673, 'Ernakulam', 'Kerala', 'en'],
  ['Bhubaneswar', 20.2961, 85.8245, 'Khordha', 'Odisha', 'en'],
  ['Guwahati', 26.1445, 91.7362, 'Kamrup Metropolitan', 'Assam', 'en'],
];

function km(lat1, lon1, lat2, lon2) {
  const r = (d) => (d * Math.PI) / 180;
  const a = Math.sin(r(lat2 - lat1) / 2) ** 2 + Math.cos(r(lat1)) * Math.cos(r(lat2)) * Math.sin(r(lon2 - lon1) / 2) ** 2;
  return 6371 * 2 * Math.asin(Math.sqrt(a));
}

export function nearestPlace(lat, lon) {
  let best = null;
  for (const [city, clat, clon, district, state, lang] of CITIES) {
    const d = km(lat, lon, clat, clon);
    if (!best || d < best.km) best = { city, district, state, lang, km: d };
  }
  if (!best || best.km > 200) return null;
  return { ...best, place: `${best.city}, ${best.state}` };
}

// Resolves a place or null. Never rejects; times out quietly.
export function locate(timeoutMs = 6000) {
  if (!navigator.geolocation) return Promise.resolve(null);
  return new Promise((resolve) => {
    const timer = setTimeout(() => resolve(null), timeoutMs + 500);
    navigator.geolocation.getCurrentPosition(
      (pos) => { clearTimeout(timer); resolve(nearestPlace(pos.coords.latitude, pos.coords.longitude)); },
      () => { clearTimeout(timer); resolve(null); },
      { enableHighAccuracy: false, timeout: timeoutMs, maximumAge: 600000 },
    );
  });
}
