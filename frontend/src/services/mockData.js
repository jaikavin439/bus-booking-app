export const CITIES = [
    "Chennai", "Madurai", "Coimbatore", "Bangalore", "Trichy", "Salem", "Tirunelveli", "Pondicherry",
];
export const OPERATORS = [
    { id: "op1", name: "Sample Travels", rating: 4.3, totalTrips: 12400 },
    { id: "op2", name: "Sri Express", rating: 4.1, totalTrips: 9800 },
    { id: "op3", name: "TN Bus Travels", rating: 3.9, totalTrips: 7600 },
    { id: "op4", name: "SouthLine Travels", rating: 4.5, totalTrips: 15200 },
];
const BUS_TYPES = ["AC Sleeper", "Non-AC Sleeper", "AC Seater", "Non-AC Seater"];
const ALL_AMENITIES = [
    "WiFi", "Charging Point", "Water Bottle", "Blanket", "Pillow", "Reading Light", "Emergency Exit", "GPS Tracking",
];
const LANDMARKS = ["Bus Stand", "Railway Station", "Toll Gate", "Metro Station", "Main Junction", "Bypass Signal"];
function seededRandom(seed) {
    let s = seed;
    return () => {
        s = (s * 9301 + 49297) % 233280;
        return s / 233280;
    };
}
function pick(arr, rnd) {
    return arr[Math.floor(rnd() * arr.length)];
}
function buildBoardingPoints(city, rnd) {
    const count = 2 + Math.floor(rnd() * 2);
    const points = [];
    for (let i = 0; i < count; i++) {
        const h = String(18 + i).padStart(2, "0");
        points.push({
            id: `${city}-bp-${i}`,
            name: `${city} ${pick(LANDMARKS, rnd)}`,
            time: `${h}:${pick(["00", "15", "30", "45"], rnd)}`,
            landmark: pick(["Near flyover", "Opp. petrol bunk", "Next to mall", "Beside temple"], rnd),
        });
    }
    return points;
}
export function buildRoutes() {
    const routes = [];
    let idc = 0;
    for (const source of CITIES) {
        for (const destination of CITIES) {
            if (source === destination)
                continue;
            idc++;
            const rnd = seededRandom(idc * 7 + source.length);
            routes.push({
                id: `route-${idc}`,
                source,
                destination,
                distanceKm: 80 + Math.floor(rnd() * 500),
                durationMins: 120 + Math.floor(rnd() * 480),
                boardingPoints: buildBoardingPoints(source, rnd),
                droppingPoints: buildBoardingPoints(destination, rnd),
            });
        }
    }
    return routes;
}
export const ROUTES = buildRoutes();
function generateSeats(rnd, busType, basePrice) {
    const isSleeper = busType.includes("Sleeper");
    const seats = [];
    const rows = isSleeper ? 8 : 10;
    let seatNum = 1;
    for (let r = 1; r <= rows; r++) {
        const cols = isSleeper ? [1, 2, 4, 5] : [1, 2, 4, 5];
        for (const c of cols) {
            const label = `${String.fromCharCode(64 + r)}${c}`;
            const roll = rnd();
            let state = "AVAILABLE";
            if (roll < 0.18)
                state = "BOOKED";
            else if (roll < 0.24)
                state = "LADIES";
            const priceVariance = c <= 2 ? 0 : Math.floor(rnd() * 40);
            seats.push({
                id: `S${r}${c}-${seatNum}`,
                number: label,
                deck: isSleeper && r > rows / 2 ? "UPPER" : "LOWER",
                type: isSleeper ? "sleeper" : "seater",
                state,
                price: basePrice + priceVariance,
                row: r,
                col: c,
            });
            seatNum++;
        }
    }
    return seats;
}
function generateReviews(rnd, operatorName) {
    const comments = [
        "Comfortable journey, driver was careful and punctual.",
        "Bus was clean, staff was courteous throughout the trip.",
        "Seats could be better but overall a decent experience.",
        "Arrived on time, would book again on this route.",
        "AC was working well, blanket and pillow provided.",
        "Boarding point was easy to find, smooth check-in.",
    ];
    const names = ["Arun K.", "Priya S.", "Karthik R.", "Divya M.", "Suresh N.", "Lakshmi V."];
    const count = 2 + Math.floor(rnd() * 4);
    const reviews = [];
    for (let i = 0; i < count; i++) {
        reviews.push({
            id: `rev-${operatorName}-${i}-${Math.floor(rnd() * 10000)}`,
            author: pick(names, rnd),
            rating: 3 + Math.round(rnd() * 2),
            comment: pick(comments, rnd),
            date: `2026-0${1 + Math.floor(rnd() * 7)}-1${Math.floor(rnd() * 9)}`,
        });
    }
    return reviews;
}
function addMinutes(time, mins) {
    const [h, m] = time.split(":").map(Number);
    const total = h * 60 + m + mins;
    const nh = Math.floor((total % (24 * 60)) / 60);
    const nm = total % 60;
    return `${String(nh).padStart(2, "0")}:${String(nm).padStart(2, "0")}`;
}
export function buildSchedulesForRoute(route, date) {
    const schedules = [];
    const rnd = seededRandom(route.id.length * 31 + date.length + route.source.length * 3);
    const busCount = 4 + Math.floor(rnd() * 4);
    for (let i = 0; i < busCount; i++) {
        const operator = pick(OPERATORS, rnd);
        const busType = pick(BUS_TYPES, rnd);
        const basePrice = 400 + Math.floor(rnd() * 900);
        const departureTime = `${String(6 + Math.floor(rnd() * 18)).padStart(2, "0")}:${pick(["00", "15", "30", "45"], rnd)}`;
        const arrivalTime = addMinutes(departureTime, route.durationMins);
        const shuffledAmenities = [...ALL_AMENITIES].sort(() => rnd() - 0.5).slice(0, 3 + Math.floor(rnd() * 4));
        const seats = generateSeats(rnd, busType, basePrice);
        const availableSeats = seats.filter((s) => s.state === "AVAILABLE" || s.state === "LADIES").length;
        schedules.push({
            id: `sch-${route.id}-${date}-${i}`,
            busId: `bus-${route.id}-${i}`,
            operatorId: operator.id,
            routeId: route.id,
            busName: `${operator.name} ${pick(["Express", "Deluxe", "Volvo", "Multi-Axle"], rnd)}`,
            busType,
            amenities: shuffledAmenities,
            rating: Math.round((3.4 + rnd() * 1.6) * 10) / 10,
            reviewCount: 20 + Math.floor(rnd() * 900),
            photos: [],
            departureTime,
            arrivalTime,
            durationMins: route.durationMins,
            date,
            basePrice,
            availableSeats,
            totalSeats: seats.length,
            seats,
            cancellationPolicy: [
                { hoursBefore: 48, refundPercent: 90 },
                { hoursBefore: 24, refundPercent: 75 },
                { hoursBefore: 12, refundPercent: 50 },
                { hoursBefore: 0, refundPercent: 0 },
            ],
            reviews: generateReviews(rnd, operator.name),
            singleMultiAxle: rnd() > 0.5 ? "Multi Axle" : "Single Axle",
        });
    }
    return schedules;
}
export const COUPONS = [
    { code: "FIRSTBUS", description: "20% off on your first booking", discountPercent: 20, maxDiscount: 150, minAmount: 300, expiresAt: "2026-12-31" },
    { code: "SAVE100", description: "Flat savings on bookings above ₹800", discountPercent: 100, maxDiscount: 100, minAmount: 800, expiresAt: "2026-12-31" },
    { code: "WELCOME50", description: "₹50 off for new users", discountPercent: 50, maxDiscount: 50, minAmount: 200, expiresAt: "2026-10-31" },
    { code: "EXPIRED10", description: "Expired promotional coupon", discountPercent: 10, maxDiscount: 80, minAmount: 100, expiresAt: "2026-01-01" },
];
export const POPULAR_ROUTES = [
    { source: "Chennai", destination: "Madurai" },
    { source: "Chennai", destination: "Coimbatore" },
    { source: "Bangalore", destination: "Chennai" },
    { source: "Coimbatore", destination: "Bangalore" },
    { source: "Chennai", destination: "Trichy" },
    { source: "Madurai", destination: "Tirunelveli" },
];
//# sourceMappingURL=mockData.js.map