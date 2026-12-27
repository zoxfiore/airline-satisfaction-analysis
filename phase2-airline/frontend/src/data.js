export const THEMES = [
  {
    key: "Comfort",
    title: "Comfort",
    blurb: "How the cabin feels once you sit down.",
    ratings: ["cleanliness", "food_and_drink", "seat_comfort", "inflight_entertainment"],
  },
  {
    key: "Convenience",
    title: "Convenience",
    blurb: "How easy the trip is to plan and reach.",
    ratings: ["ease_of_online_booking", "gate_location", "departure_arrival_time_convenient", "inflight_wifi_service"],
  },
  {
    key: "Staff",
    title: "Staff",
    blurb: "How people and luggage are taken care of.",
    ratings: ["inflight_service", "baggage_handling", "on_board_service", "leg_room_service"],
  },
  {
    key: "Boarding",
    title: "Boarding",
    blurb: "How smoothly you get from the door to your seat.",
    ratings: ["online_boarding", "checkin_service"],
  },
];

export const RATING_LABELS = {
  cleanliness: "Cleanliness",
  food_and_drink: "Food and drink",
  seat_comfort: "Seat comfort",
  inflight_entertainment: "Entertainment",
  ease_of_online_booking: "Online booking",
  gate_location: "Gate location",
  departure_arrival_time_convenient: "Flight times",
  inflight_wifi_service: "Wi-Fi",
  inflight_service: "Cabin crew",
  baggage_handling: "Baggage handling",
  on_board_service: "On-board service",
  leg_room_service: "Legroom",
  online_boarding: "Online boarding",
  checkin_service: "Check-in",
};

export const COLUMN_TO_FIELD = {
  Cleanliness: "cleanliness",
  "Food and drink": "food_and_drink",
  "Seat comfort": "seat_comfort",
  "Inflight entertainment": "inflight_entertainment",
  "Ease of Online booking": "ease_of_online_booking",
  "Gate location": "gate_location",
  "Departure/Arrival time convenient": "departure_arrival_time_convenient",
  "Inflight wifi service": "inflight_wifi_service",
  "Inflight service": "inflight_service",
  "Baggage handling": "baggage_handling",
  "On-board service": "on_board_service",
  "Leg room service": "leg_room_service",
  "Online boarding": "online_boarding",
  "Checkin service": "checkin_service",
  "Type of Travel": "type_of_travel",
  Class: "travel_class",
  "Customer Type": "customer_type",
  Gender: "gender",
  Age: "age",
  "Flight Distance": "flight_distance",
  "Departure Delay in Minutes": "departure_delay",
};

export const FIELD_LABELS = {
  ...RATING_LABELS,
  type_of_travel: "Reason for travel",
  travel_class: "Class",
  customer_type: "Loyalty",
  gender: "Gender",
  age: "Age",
  flight_distance: "Flight distance",
  departure_delay: "Departure delay",
};

export const CHOICES = {
  type_of_travel: [
    { value: "Business travel", label: "Business trip" },
    { value: "Personal Travel", label: "Personal trip" },
  ],
  travel_class: [
    { value: "Eco", label: "Eco" },
    { value: "Eco Plus", label: "Eco Plus" },
    { value: "Business", label: "Business" },
  ],
  customer_type: [
    { value: "Loyal Customer", label: "Yes, regularly" },
    { value: "disloyal Customer", label: "Rarely or never" },
  ],
  gender: [
    { value: "Female", label: "Female" },
    { value: "Male", label: "Male" },
  ],
};

export const PRESETS = [
  {
    name: "Middle of the road",
    note: "Eco business trip, average service",
    passenger: {
      gender: "Female", customer_type: "Loyal Customer", age: 35, type_of_travel: "Business travel",
      travel_class: "Eco", flight_distance: 800, departure_delay: 10,
      inflight_wifi_service: 2, departure_arrival_time_convenient: 3, ease_of_online_booking: 2,
      gate_location: 3, food_and_drink: 4, online_boarding: 2, seat_comfort: 4,
      inflight_entertainment: 4, on_board_service: 4, leg_room_service: 3, baggage_handling: 4,
      checkin_service: 3, inflight_service: 4, cleanliness: 4,
    },
  },
  {
    name: "Happy road warrior",
    note: "Loyal, business class, smooth day",
    passenger: {
      gender: "Male", customer_type: "Loyal Customer", age: 42, type_of_travel: "Business travel",
      travel_class: "Business", flight_distance: 2400, departure_delay: 0,
      inflight_wifi_service: 4, departure_arrival_time_convenient: 4, ease_of_online_booking: 4,
      gate_location: 3, food_and_drink: 4, online_boarding: 5, seat_comfort: 5,
      inflight_entertainment: 5, on_board_service: 5, leg_room_service: 4, baggage_handling: 5,
      checkin_service: 4, inflight_service: 5, cleanliness: 5,
    },
  },
  {
    name: "Frustrated tourist",
    note: "First trip, Eco, delayed, weak Wi-Fi",
    passenger: {
      gender: "Female", customer_type: "disloyal Customer", age: 24, type_of_travel: "Personal Travel",
      travel_class: "Eco", flight_distance: 650, departure_delay: 45,
      inflight_wifi_service: 2, departure_arrival_time_convenient: 3, ease_of_online_booking: 2,
      gate_location: 3, food_and_drink: 2, online_boarding: 2, seat_comfort: 2,
      inflight_entertainment: 2, on_board_service: 3, leg_room_service: 2, baggage_handling: 3,
      checkin_service: 3, inflight_service: 3, cleanliness: 2,
    },
  },
];

export const GITHUB_URL = "https://github.com/zoxfiore/airline-satisfaction-analysis";

export const PHOTO = {
  url: "https://images.unsplash.com/photo-1536435427574-ed972b0e8ab9?w=2400&q=80&auto=format&fit=crop",
  page: "https://unsplash.com/photos/woman-sitting-inside-airliner-1Z0ALSrFo38",
};

// In the order of the trip, so the services known before landing come first.
export const RATING_QUESTIONS = {
  ease_of_online_booking: "How easy was it to book online?",
  departure_arrival_time_convenient: "Did the flight times suit you?",
  gate_location: "How convenient was the gate location?",
  checkin_service: "How was the check-in?",
  online_boarding: "How smooth was online boarding?",
  inflight_wifi_service: "How was the Wi-Fi on board?",
  seat_comfort: "How comfortable was your seat?",
  leg_room_service: "Did you have enough legroom?",
  cleanliness: "How clean was the cabin?",
  food_and_drink: "How were the food and drinks?",
  inflight_entertainment: "How was the entertainment?",
  on_board_service: "How was the service on board?",
  inflight_service: "How was the cabin crew?",
  baggage_handling: "How was your baggage handled?",
};

export const RATING_SCALE = [
  { value: 1, label: "Very poor" },
  { value: 2, label: "Poor" },
  { value: 3, label: "Okay" },
  { value: 4, label: "Good" },
  { value: 5, label: "Excellent" },
];

export const RATING_THEME = Object.fromEntries(THEMES.flatMap((t) => t.ratings.map((r) => [r, t.title])));

// Training medians: the backend uses the same values for ratings that are not known yet.
export const TYPICAL_RATINGS = {
  inflight_wifi_service: 3, departure_arrival_time_convenient: 3, ease_of_online_booking: 3, gate_location: 3,
  food_and_drink: 3, online_boarding: 4, seat_comfort: 4, inflight_entertainment: 4, on_board_service: 4,
  leg_room_service: 4, baggage_handling: 4, checkin_service: 3, inflight_service: 4, cleanliness: 3,
};

// Services the airline already knows about before the plane lands (asked first).
export const EARLY_FIELDS = [
  "ease_of_online_booking", "departure_arrival_time_convenient", "gate_location",
  "checkin_service", "online_boarding", "inflight_wifi_service",
];

export const COST_LABELS = { low: "Low cost", medium: "Medium cost", high: "High cost" };
