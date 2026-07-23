
let currentRideId = null;

/* ---------------- REGISTER ---------------- */

function registerUser() {

    let name = document.getElementById("name").value;
    let email = document.getElementById("email").value;
    let phone = document.getElementById("phone").value;
    let password = document.getElementById("password").value;

    fetch("http://localhost:5001/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, phone, password })
    })
    .then(res => res.json())
    .then(data => {
        document.getElementById("message").innerHTML =
            `<h3 style="color:green">${data.message}</h3>`;
    })
    .catch(err => {
        console.log(err);
        alert("Registration failed");
    });
}

/* ---------------- LOGIN ---------------- */

function loginUser() {

    let email = document.getElementById("email").value;
    let password = document.getElementById("password").value;

    fetch("http://localhost:5001/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password })
    })
    .then(res => res.json())
    .then(data => {

        document.getElementById("message").innerHTML =
            `<h3 style="color:${data.message === "Login Success" ? "green" : "red"}">
                ${data.message}
            </h3>`;
    })
    .catch(err => {
        console.log(err);
        alert("Login failed");
    });
}

/* ---------------- CALCULATE FARE + SHOW RIDE ---------------- */

function calculateFare() {

    let pickup = document.getElementById("pickup").value;
    let destination = document.getElementById("destination").value;
    let vehicle = document.getElementById("vehicle").value;

    if (!pickup || !destination) {
        alert("Enter pickup and destination");
        return;
    }

    // TEMP VALUES (replace with Google Maps API later)
    let distance = 10;
    let time = 20;

    let rate = 0;

    if (vehicle === "Bike") rate = 8;
    else if (vehicle === "Auto") rate = 10;
    else if (vehicle === "Hatchback") rate = 12;
    else if (vehicle === "Sedan") rate = 15;
    else rate = 20;

    let fare = (distance * rate) + (time * 0.5);

    document.getElementById("result").innerHTML = `
        <div class="summary-card">

            <h2>🚖 Ride Summary</h2>

            <p><strong>Pickup:</strong> ${pickup}</p>
            <p><strong>Destination:</strong> ${destination}</p>
            <p><strong>Distance:</strong> ${distance} KM</p>
            <p><strong>Time:</strong> ${time} min</p>
            <p><strong>Fare:</strong> ₹${fare.toFixed(2)}</p>

            <p style="color:red; font-weight:bold;">
                ⚠ Cancellation Policy: 45% of fare will be deducted if cancelled after booking
            </p>

            <div style="display:flex; gap:10px; justify-content:center; margin-top:15px;">

                <button onclick="bookRide('${pickup}','${destination}','${vehicle}',${distance},${time},${fare})"
                    style="padding:10px 15px; background:green; color:white; border:none; border-radius:6px; cursor:pointer;">
                    🚀 Confirm Ride
                </button>

                <button onclick="clearRide()"
                    style="padding:10px 15px; background:red; color:white; border:none; border-radius:6px; cursor:pointer;">
                    ❌ Cancel
                </button>

            </div>

        </div>
    `;
}

/* ---------------- CLEAR UI ---------------- */

function clearRide() {
    document.getElementById("result").innerHTML = "";
}

/* ---------------- BOOK RIDE ---------------- */

function bookRide(pickup, destination, vehicle, distance, time, fare) {

    fetch("http://localhost:5001/bookride", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pickup, destination, vehicle, distance, time, fare })
    })
    .then(res => res.json())
    .then(data => {

        currentRideId = data.ride.id;

        document.getElementById("result").innerHTML = `
            <div class="success-card">

                <h2>🎉 ${data.message}</h2>

                <p><strong>Distance:</strong> ${distance} KM</p>
                <p><strong>Time:</strong> ${time} min</p>
                <p><strong>Fare:</strong> ₹${fare.toFixed(2)}</p>

                <p style="color:red; font-weight:bold;">
                    ⚠ 45% cancellation penalty applies after confirmed booking
                </p>

                <button onclick="cancelRide(${data.ride.id})"
                    style="padding:10px 15px; background:red; color:white; border:none; border-radius:6px; cursor:pointer;">
                    ❌ Cancel Ride
                </button>

            </div>
        `;
    })
    .catch(err => {
        console.log(err);
        alert("Booking failed");
    });
}

/* ---------------- CANCEL RIDE (BACKEND PENALTY 45%) ---------------- */

function cancelRide(id) {

    fetch("http://localhost:5001/cancelride", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id })
    })
    .then(res => res.json())
    .then(data => {

        document.getElementById("result").innerHTML = `
            <div class="cancel-card">

                <h2>❌ ${data.message}</h2>

                <p>💰 Penalty Charged: ₹${data.penalty}</p>

                <p style="color:red; font-weight:bold;">
                    ⚠ ${data.note || "45% fare deducted as cancellation penalty"}
                </p>

            </div>
        `;
    })
    .catch(err => {
        console.log(err);
        alert("Cancel failed");
    });
}

function viewRides() {

    fetch("http://localhost:5001/rides")
    .then(res => res.json())
    .then(data => {

        let html = `<h2>🚖 Ride History</h2>`;

        if (data.length === 0) {
            html += `<p>No rides found</p>`;
        } else {

            data.forEach(ride => {

                html += `
                    <div class="summary-card">
                        <p><strong>ID:</strong> ${ride.id}</p>
                        <p><strong>Pickup:</strong> ${ride.pickup}</p>
                        <p><strong>Destination:</strong> ${ride.destination}</p>
                        <p><strong>Vehicle:</strong> ${ride.vehicle}</p>
                        <p><strong>Distance:</strong> ${ride.distance} KM</p>
                        <p><strong>Time:</strong> ${ride.time} min</p>
                        <p><strong>Fare:</strong> ₹${ride.fare}</p>
                        <p><strong>Status:</strong> ${ride.status}</p>

                        ${ride.status === "Cancelled"
                            ? `<p style="color:red;"><strong>Penalty:</strong> ₹${ride.penalty}</p>`
                            : ""
                        }
                    </div>
                    <hr>
                `;
            });
        }

        document.getElementById("result").innerHTML = html;
    })
    .catch(err => {
        console.log(err);
        alert("Failed to load rides");
    });
}