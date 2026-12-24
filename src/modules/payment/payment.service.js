"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.paymentService = void 0;
const stripe_1 = __importDefault(require("stripe"));
const inex_1 = __importDefault(require("../../config/inex"));
const db_1 = require("../../db");
const getStripeClient = () => {
    if (!inex_1.default.stripe_secret_key) {
        throw new Error("Stripe secret key is not configured on the server.");
    }
    return new stripe_1.default(inex_1.default.stripe_secret_key);
};
const createCheckoutSession = async (studentId, bookingId) => {
    const stripe = getStripeClient();
    const bookingResult = await db_1.pool.query(`SELECT
       b.id,
       b."studentId",
       b."seatId",
       b.status AS booking_status,
       s."seatNumber",
       s.price,
       s.status AS seat_status,
       r."roomNumber",
       h.name AS hostel_name,
       u.email AS student_email
     FROM Bookings b
     JOIN Seats s ON b."seatId" = s.id
     JOIN Rooms r ON s."roomId" = r.id
     JOIN Hostels h ON r."hostelId" = h.id
     JOIN Users u ON b."studentId" = u.id
     WHERE b.id = $1 AND b."studentId" = $2`, [bookingId, studentId]);
    if (bookingResult.rowCount === 0) {
        throw new Error("Booking not found!");
    }
    const booking = bookingResult.rows[0];
    if (booking.booking_status !== "Pending") {
        throw new Error(`Booking cannot be paid in '${booking.booking_status}' status.`);
    }
    if (booking.seat_status !== "Available") {
        throw new Error("Seat is no longer available!");
    }
    const amount = Number(booking.price);
    if (!Number.isFinite(amount) || amount <= 0) {
        throw new Error("Seat price must be greater than zero to initiate payment.");
    }
    const unitAmount = Math.round(amount * 100);
    const clientUrl = inex_1.default.client_url.replace(/\/$/, "");
    const session = await stripe.checkout.sessions.create({
        mode: "payment",
        customer_email: booking.student_email,
        line_items: [
            {
                price_data: {
                    currency: "usd",
                    unit_amount: unitAmount,
                    product_data: {
                        name: `${booking.hostel_name} - Room ${booking.roomNumber}, Seat ${booking.seatNumber}`,
                        description: `Hostel seat booking #${booking.id}`,
                    },
                },
                quantity: 1,
            },
        ],
        metadata: {
            bookingId: String(booking.id),
            studentId: String(studentId),
            seatId: String(booking.seatId),
        },
        payment_intent_data: {
            metadata: {
                bookingId: String(booking.id),
                studentId: String(studentId),
                seatId: String(booking.seatId),
            },
        },
        success_url: `${clientUrl}/student/bookings?payment=success&session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${clientUrl}/student/bookings?payment=cancelled&booking_id=${booking.id}`,
    });
    await db_1.pool.query(`INSERT INTO Payments ("bookingId", "studentId", amount, currency, status, stripe_session_id)
     VALUES ($1, $2, $3, 'usd', 'Pending', $4)`, [booking.id, studentId, amount, session.id]);
    return {
        sessionId: session.id,
        url: session.url,
    };
};
const markPaymentSucceeded = async (sessionId, paymentIntentId, bookingId, eventId, eventType) => {
    const client = await db_1.pool.connect();
    try {
        await client.query("BEGIN");
        if (eventId && eventType) {
            const inserted = await client.query(`INSERT INTO StripeWebhookEvents (event_id, event_type)
         VALUES ($1, $2)
         ON CONFLICT (event_id) DO NOTHING
         RETURNING event_id`, [eventId, eventType]);
            if (inserted.rowCount === 0) {
                await client.query("COMMIT");
                return { duplicate: true, booking: null };
            }
        }
        const paymentUpdate = await client.query(`UPDATE Payments
       SET status = 'Succeeded',
           stripe_payment_intent_id = COALESCE($2, stripe_payment_intent_id),
           updated_at = NOW()
       WHERE stripe_session_id = $1
       RETURNING *`, [sessionId, paymentIntentId]);
        const resolvedBookingId = paymentUpdate.rows[0]?.bookingId ?? bookingId ?? null;
        let updatedBooking = null;
        if (resolvedBookingId) {
            const bookingUpdate = await client.query(`UPDATE Bookings
         SET status = 'Paid',
             updated_at = NOW()
         WHERE id = $1 AND status = 'Pending'
         RETURNING *`, [resolvedBookingId]);
            updatedBooking = bookingUpdate.rows[0] || null;
        }
        await client.query("COMMIT");
        return { duplicate: false, payment: paymentUpdate.rows[0] || null, booking: updatedBooking };
    }
    catch (error) {
        await client.query("ROLLBACK");
        throw error;
    }
    finally {
        client.release();
    }
};
const markPaymentFailed = async (sessionId, paymentIntentId, eventId, eventType) => {
    const client = await db_1.pool.connect();
    try {
        await client.query("BEGIN");
        if (eventId && eventType) {
            const inserted = await client.query(`INSERT INTO StripeWebhookEvents (event_id, event_type)
         VALUES ($1, $2)
         ON CONFLICT (event_id) DO NOTHING
         RETURNING event_id`, [eventId, eventType]);
            if (inserted.rowCount === 0) {
                await client.query("COMMIT");
                return { duplicate: true };
            }
        }
        if (sessionId) {
            await client.query(`UPDATE Payments
         SET status = 'Failed',
             stripe_payment_intent_id = COALESCE($2, stripe_payment_intent_id),
             updated_at = NOW()
         WHERE stripe_session_id = $1 AND status = 'Pending'`, [sessionId, paymentIntentId]);
        }
        else if (paymentIntentId) {
            await client.query(`UPDATE Payments
         SET status = 'Failed',
             updated_at = NOW()
         WHERE stripe_payment_intent_id = $1 AND status = 'Pending'`, [paymentIntentId]);
        }
        await client.query("COMMIT");
        return { duplicate: false };
    }
    catch (error) {
        await client.query("ROLLBACK");
        throw error;
    }
    finally {
        client.release();
    }
};
const handleWebhookEvent = async (rawBody, signature) => {
    const stripe = getStripeClient();
    if (!inex_1.default.stripe_webhook_secret) {
        throw new Error("Stripe webhook secret is not configured.");
    }
    const event = stripe.webhooks.constructEvent(rawBody, signature, inex_1.default.stripe_webhook_secret);
    switch (event.type) {
        case "checkout.session.completed": {
            const session = event.data.object;
            if (session.payment_status === "paid") {
                await markPaymentSucceeded(session.id, typeof session.payment_intent === "string"
                    ? session.payment_intent
                    : null, session.metadata?.bookingId, event.id, event.type);
            }
            break;
        }
        case "checkout.session.async_payment_succeeded": {
            const session = event.data.object;
            await markPaymentSucceeded(session.id, typeof session.payment_intent === "string"
                ? session.payment_intent
                : null, session.metadata?.bookingId, event.id, event.type);
            break;
        }
        case "checkout.session.expired":
        case "checkout.session.async_payment_failed": {
            const session = event.data.object;
            await markPaymentFailed(session.id, typeof session.payment_intent === "string"
                ? session.payment_intent
                : null, event.id, event.type);
            break;
        }
        case "payment_intent.payment_failed": {
            const intent = event.data.object;
            await markPaymentFailed(null, intent.id, event.id, event.type);
            break;
        }
        default:
            break;
    }
    return { received: true, type: event.type };
};
const verifyCheckoutSession = async (studentId, sessionId) => {
    const stripe = getStripeClient();
    const paymentRow = await db_1.pool.query(`SELECT * FROM Payments WHERE stripe_session_id = $1 AND "studentId" = $2`, [sessionId, studentId]);
    if (paymentRow.rowCount === 0) {
        throw new Error("Payment session not found!");
    }
    const session = await stripe.checkout.sessions.retrieve(sessionId);
    if (session.metadata?.studentId !== String(studentId)) {
        throw new Error("Unauthorized payment session verification!");
    }
    if (session.payment_status === "paid") {
        const result = await markPaymentSucceeded(session.id, typeof session.payment_intent === "string"
            ? session.payment_intent
            : null, session.metadata?.bookingId);
        return {
            status: "Succeeded",
            paymentStatus: session.payment_status,
            payment: result.payment,
            booking: result.booking,
        };
    }
    if (session.status === "expired") {
        await markPaymentFailed(session.id, typeof session.payment_intent === "string"
            ? session.payment_intent
            : null);
        return {
            status: "Failed",
            paymentStatus: session.payment_status,
        };
    }
    return {
        status: "Pending",
        paymentStatus: session.payment_status,
    };
};
const getMyPaymentsFromDB = async (studentId) => {
    const result = await db_1.pool.query(`SELECT
       p.*,
       b.status AS booking_status,
       s."seatNumber",
       r."roomNumber",
       h.name AS hostel_name
     FROM Payments p
     JOIN Bookings b ON p."bookingId" = b.id
     JOIN Seats s ON b."seatId" = s.id
     JOIN Rooms r ON s."roomId" = r.id
     JOIN Hostels h ON r."hostelId" = h.id
     WHERE p."studentId" = $1
     ORDER BY p.id DESC`, [studentId]);
    return result.rows;
};
const getAllPaymentsFromDB = async () => {
    const result = await db_1.pool.query(`SELECT
       p.*,
       b.status AS booking_status,
       u.name AS student_name,
       u.email AS student_email,
       s."seatNumber",
       r."roomNumber",
       h.name AS hostel_name
     FROM Payments p
     JOIN Bookings b ON p."bookingId" = b.id
     JOIN Users u ON p."studentId" = u.id
     JOIN Seats s ON b."seatId" = s.id
     JOIN Rooms r ON s."roomId" = r.id
     JOIN Hostels h ON r."hostelId" = h.id
     ORDER BY p.id DESC`);
    return result.rows;
};
exports.paymentService = {
    createCheckoutSession,
    handleWebhookEvent,
    verifyCheckoutSession,
    getMyPaymentsFromDB,
    getAllPaymentsFromDB,
};
//# sourceMappingURL=payment.service.js.map