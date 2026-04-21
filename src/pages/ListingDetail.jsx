import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { createBooking } from "../lib/bookings";
import { getListingById, incrementListingViews } from "../lib/listings";
import { getReviewsForListing } from "../lib/reviews";
import { formatCurrency } from "../lib/utils";

function ListingDetail() {
  const { id } = useParams();
  const { user, profile } = useAuth();
  const [listing, setListing] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [message, setMessage] = useState("");
  const [form, setForm] = useState({ dates: "", quantity: 1, notes: "" });

  useEffect(() => {
    async function load() {
      const record = await getListingById(id);
      setListing(record);
      if (record) {
        await incrementListingViews(id);
        const nextReviews = await getReviewsForListing(id);
        setReviews(nextReviews);
      }
    }

    load();
  }, [id]);

  async function handleBooking(event) {
    event.preventDefault();
    if (!listing || !user || !profile) {
      return;
    }

    const baseAmount = Number(listing.price) * Number(form.quantity || 1);

    await createBooking({
      listing_id: listing.id,
      listing_title: listing.title,
      owner_id: listing.owner_id,
      requester_id: user.id,
      requester_name: profile.name,
      dates: form.dates,
      quantity: Number(form.quantity),
      notes: form.notes,
      base_amount: baseAmount,
    });

    setMessage("Booking request submitted. The owner will see a new pending request.");
    setForm({ dates: "", quantity: 1, notes: "" });
  }

  if (!listing) {
    return <div className="card">Listing not found.</div>;
  }

  return (
    <div className="grid grid-2">
      <section className="card stack">
        <span className="pill">{listing.type}</span>
        <h1>{listing.title}</h1>
        <p className="muted">{listing.description}</p>
        <div className="split">
          <strong>{formatCurrency(listing.price)}</strong>
          <span className="muted">per {listing.price_unit}</span>
        </div>
        <div className="split">
          <span>{listing.location}</span>
          <span className="muted">{listing.views || 0} views</span>
        </div>
        <div className="banner">Booking totals add a 5% service charge on top of the base price.</div>
      </section>

      <section className="card stack">
        <h2>Create Booking</h2>
        <form className="stack" onSubmit={handleBooking}>
          <label className="field">
            <span>Dates / Schedule</span>
            <input value={form.dates} onChange={(event) => setForm({ ...form, dates: event.target.value })} required />
          </label>
          <label className="field">
            <span>Quantity / Units</span>
            <input
              type="number"
              min="1"
              value={form.quantity}
              onChange={(event) => setForm({ ...form, quantity: event.target.value })}
              required
            />
          </label>
          <label className="field">
            <span>Notes</span>
            <textarea value={form.notes} onChange={(event) => setForm({ ...form, notes: event.target.value })} />
          </label>
          {message ? <div className="banner success-banner">{message}</div> : null}
          <button type="submit">Send Booking Request</button>
        </form>
      </section>

      <section className="card stack" style={{ gridColumn: "1 / -1" }}>
        <h2>Reviews</h2>
        {reviews.length ? (
          <div className="list">
            {reviews.map((review) => (
              <div key={review.id} className="info-panel">
                <div className="split">
                  <strong>{review.author_name}</strong>
                  <span>{review.rating}/5</span>
                </div>
                <p className="muted">{review.comment}</p>
              </div>
            ))}
          </div>
        ) : (
          <div className="empty-state">No reviews yet for this listing.</div>
        )}
      </section>
    </div>
  );
}

export default ListingDetail;
