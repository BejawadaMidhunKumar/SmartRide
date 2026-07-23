const express = require("express");
const cors = require("cors");
const db = require("./db");

const app = express();

app.use(cors());
app.use(express.json());

/* Home */
app.get("/", (req, res) => {
    res.send("SmartRide Backend Running");
});

/* Register */
app.post("/register", (req, res) => {

    const { name, email, phone, password } = req.body;

    const sql =
    `INSERT INTO users(name,email,phone,password)
    VALUES(?,?,?,?)`;

    db.query(
        sql,
        [name, email, phone, password],
        (err, result) => {

            if (err) {
                console.log(err);
                return res.json({
                    message: "Registration Failed"
                });
            }

            res.json({
                message: "User Registered Successfully"
            });
        }
    );
});

/* Login */
app.post("/login", (req, res) => {

    const { email, password } = req.body;

    const sql =
    `SELECT * FROM users
    WHERE email=? AND password=?`;

    db.query(
        sql,
        [email, password],
        (err, result) => {

            if (err) {
                console.log(err);
                return res.json({
                    message: "Login Failed"
                });
            }

            if (result.length > 0) {
                res.json({
                    message: "Login Success"
                });
            }
            else {
                res.json({
                    message: "Invalid Credentials"
                });
            }
        }
    );
});

/* Book Ride */
app.post("/bookride", (req, res) => {

    const {
        pickup,
        destination,
        vehicle,
        distance,
        time,
        fare
    } = req.body;

    const sql =
    `INSERT INTO rides
    (pickup,destination,vehicle,distance,time,fare,status)
    VALUES(?,?,?,?,?,?,?)`;

    db.query(
        sql,
        [
            pickup,
            destination,
            vehicle,
            distance,
            time,
            fare,
            "Booked"
        ],
        (err, result) => {

            if (err) {
                console.log(err);
                return res.json({
                    message: "Booking Failed"
                });
            }

            res.json({
                message: "Ride Booked Successfully",
                ride: {
                    id: result.insertId
                }
            });
        }
    );
});

/* Cancel Ride */
app.post("/cancelride", (req, res) => {

    const { id } = req.body;

    db.query(
        "SELECT * FROM rides WHERE id=?",
        [id],
        (err, result) => {

            if (err) {
                console.log(err);
                return res.json({
                    message: "Cancel Failed"
                });
            }

            if (result.length === 0) {
                return res.json({
                    message: "Ride not found"
                });
            }

            const ride = result[0];

            if (ride.status === "Cancelled") {
                return res.json({
                    message: "Ride already cancelled"
                });
            }

            const penalty = ride.fare * 0.45;

            db.query(
                `UPDATE rides
                SET status=?, penalty=?
                WHERE id=?`,
                ["Cancelled", penalty, id],
                (err2) => {

                    if (err2) {
                        console.log(err2);
                        return res.json({
                            message: "Cancel Failed"
                        });
                    }

                    res.json({
                        message: "Ride Cancelled Successfully",
                        penalty: penalty,
                        note: "45% fare deducted as cancellation penalty"
                    });
                }
            );
        }
    );
});

/* View All Rides */
app.get("/rides", (req, res) => {

    db.query(
        "SELECT * FROM rides",
        (err, result) => {

            if (err) {
                console.log(err);
                return res.json([]);
            }

            res.json(result);
        }
    );
});

/* View All Users */
app.get("/users", (req, res) => {

    db.query(
        "SELECT * FROM users",
        (err, result) => {

            if (err) {
                console.log(err);
                return res.json([]);
            }

            res.json(result);
        }
    );
});

/* Start Server */
app.listen(5001, () => {
    console.log("Server Running on Port 5001");
});