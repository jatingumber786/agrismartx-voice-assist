import { useEffect, useState } from "react";
import { useAuth } from "../contexts/AuthContext";
import { getBookingsForUser, updateBookingStatus } from "../lib/bookings";
import { formatCurrency, formatDate } from "../lib/utils";

function MyBookings() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState([]);

  async function load() {
    if (!user) {
      return;
    }
    const next = await getBookingsForUser(user.id);
    setBookings(next);
  }

  useEffect(() => {
    load();
  }, [user]);

  async function handleStatusChange(id, status) {
    await updateBookingStatus(id, status);
    await load();
  }

  return (
    <div className="stack">
      <div className="section-header">
        <div>
          <h1 className="page-title">My Bookings</h1>
          <p className="page-subtitle">Track requests as a requester or owner. Statuses include pending, approved, completed, cancelled, and rejected.</p>
        </div>
      </div>

      {bookings.length ? (
        <div className="list">
          {bookings.map((booking) => (
            <div key={booking.id} className="card stack">
              <div className="split">
                <div>
                  <h3>{booking.listing_title}</h3>
                  <div className="muted">{formatDate(booking.created_at)}</div>
                </div>
                <span className="pill">{booking.status}</span>
              </div>
              <div className="split">
                <span>Quantity: {booking.quantity}</span>
                <strong>{formatCurrency(booking.total_amount)}</strong>
              </div>
              <div className="inline">
                <button className="secondary" type="button" onClick={() => handleStatusChange(booking.id, "approved")}>
                  Approve
                </button>
                <button className="secondary" type="button" onClick={() => handleStatusChange(booking.id, "completed")}>
                  Complete
                </button>
                <button className="ghost" type="button" onClick={() => handleStatusChange(booking.id, "cancelled")}>
                  Cancel
                </button>
                <button className="danger" type="button" onClick={() => handleStatusChange(booking.id, "rejected")}>
                  Reject
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="empty-state">No bookings yet.</div>
      )}
    </div>
  );
}

export default MyBookings;
