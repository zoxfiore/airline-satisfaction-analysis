from typing import Literal, Optional

from pydantic import BaseModel, ConfigDict, Field, create_model

Rating = Field(ge=1, le=5)


class Passenger(BaseModel):
    model_config = ConfigDict(
        json_schema_extra={
            "example": {
                "gender": "Female",
                "customer_type": "Loyal Customer",
                "age": 35,
                "type_of_travel": "Business travel",
                "travel_class": "Eco",
                "flight_distance": 800,
                "departure_delay": 10,
                "inflight_wifi_service": 2,
                "departure_arrival_time_convenient": 3,
                "ease_of_online_booking": 2,
                "gate_location": 3,
                "food_and_drink": 4,
                "online_boarding": 2,
                "seat_comfort": 4,
                "inflight_entertainment": 4,
                "on_board_service": 4,
                "leg_room_service": 3,
                "baggage_handling": 4,
                "checkin_service": 3,
                "inflight_service": 4,
                "cleanliness": 4,
            }
        }
    )

    gender: Literal["Female", "Male"]
    customer_type: Literal["Loyal Customer", "disloyal Customer"]
    age: int = Field(ge=1, le=120)
    type_of_travel: Literal["Business travel", "Personal Travel"]
    travel_class: Literal["Business", "Eco", "Eco Plus"]
    flight_distance: int = Field(gt=0, le=20000)
    departure_delay: int = Field(ge=0, le=2000)

    inflight_wifi_service: int = Rating
    departure_arrival_time_convenient: int = Rating
    ease_of_online_booking: int = Rating
    gate_location: int = Rating
    food_and_drink: int = Rating
    online_boarding: int = Rating
    seat_comfort: int = Rating
    inflight_entertainment: int = Rating
    on_board_service: int = Rating
    leg_room_service: int = Rating
    baggage_handling: int = Rating
    checkin_service: int = Rating
    inflight_service: int = Rating
    cleanliness: int = Rating


PROFILE_FIELDS = ["gender", "customer_type", "age", "type_of_travel", "travel_class", "flight_distance", "departure_delay"]
RATING_FIELDS = [name for name in Passenger.model_fields if name not in PROFILE_FIELDS]

# Same passenger, but the 14 ratings are optional: early in the trip only some are known.
PartialPassenger = create_model(
    "PartialPassenger",
    __base__=Passenger,
    **{name: (Optional[int], Field(None, ge=1, le=5)) for name in RATING_FIELDS},
)


FIELD_TO_COLUMN = {
    "gender": "Gender",
    "customer_type": "Customer Type",
    "age": "Age",
    "type_of_travel": "Type of Travel",
    "travel_class": "Class",
    "flight_distance": "Flight Distance",
    "departure_delay": "Departure Delay in Minutes",
    "inflight_wifi_service": "Inflight wifi service",
    "departure_arrival_time_convenient": "Departure/Arrival time convenient",
    "ease_of_online_booking": "Ease of Online booking",
    "gate_location": "Gate location",
    "food_and_drink": "Food and drink",
    "online_boarding": "Online boarding",
    "seat_comfort": "Seat comfort",
    "inflight_entertainment": "Inflight entertainment",
    "on_board_service": "On-board service",
    "leg_room_service": "Leg room service",
    "baggage_handling": "Baggage handling",
    "checkin_service": "Checkin service",
    "inflight_service": "Inflight service",
    "cleanliness": "Cleanliness",
}
