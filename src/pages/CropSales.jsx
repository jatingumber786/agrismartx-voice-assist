import { useEffect, useState } from "react";
import { useAuth } from "../contexts/AuthContext";
import { acceptCropBuyer, expressCropInterest, getCropInterestsForFarmer, getCropPosts } from "../lib/cropSales";
import { formatCurrency } from "../lib/utils";

function CropSales() {
  const { user, profile } = useAuth();
  const [posts, setPosts] = useState([]);
  const [interests, setInterests] = useState([]);
  const [message, setMessage] = useState("");

  async function load() {
    const nextPosts = await getCropPosts();
    setPosts(nextPosts);
    if (profile?.role === "farmer" && user) {
      const nextInterests = await getCropInterestsForFarmer(user.id);
      setInterests(nextInterests);
    }
  }

  useEffect(() => {
    load();
  }, [profile?.role, user]);

  async function handleInterest(post) {
    if (!user || !profile) {
      return;
    }

    await expressCropInterest({
      crop_post_id: post.id,
      crop_name: post.crop_name,
      farmer_id: post.farmer_id,
      buyer_id: user.id,
      buyer_name: profile.name,
      message: `${profile.name} wants to discuss ${post.crop_name}.`,
    });
    setMessage("Interest sent to the farmer.");
  }

  async function handleAccept(interest) {
    await acceptCropBuyer(interest.id, interest.crop_post_id);
    await load();
  }

  return (
    <div className="grid grid-2">
      <section className="card stack">
        <div className="section-header">
          <div>
            <h1 className="page-title">Crop Sales</h1>
            <p className="page-subtitle">Farmers can post crop lots. Buyers can express interest and farmers can accept one buyer.</p>
          </div>
        </div>
        {message ? <div className="banner success-banner">{message}</div> : null}
        <div className="list">
          {posts.map((post) => (
            <article key={post.id} className="info-panel stack">
              <div className="split">
                <strong>{post.crop_name}</strong>
                <span className="pill">{post.status}</span>
              </div>
              <p className="muted">{post.description}</p>
              <div className="split">
                <span>
                  {post.quantity} {post.unit}
                </span>
                <strong>{formatCurrency(post.price_per_unit)} / unit</strong>
              </div>
              <span>{post.location}</span>
              {profile?.role === "buyer" && post.status === "open" ? (
                <button type="button" onClick={() => handleInterest(post)}>
                  Express Interest
                </button>
              ) : null}
            </article>
          ))}
        </div>
      </section>

      <section className="card stack">
        <h2>Farmer Requests</h2>
        {profile?.role === "farmer" ? (
          interests.length ? (
            <div className="list">
              {interests.map((interest) => (
                <div key={interest.id} className="info-panel stack">
                  <div className="split">
                    <strong>{interest.crop_name}</strong>
                    <span className="pill">{interest.status}</span>
                  </div>
                  <p className="muted">{interest.buyer_name}</p>
                  {interest.status === "pending" ? (
                    <button type="button" onClick={() => handleAccept(interest)}>
                      Accept Buyer
                    </button>
                  ) : null}
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-state">No buyer interests yet.</div>
          )
        ) : (
          <div className="banner">Buyer requests are visible here only for farmer accounts.</div>
        )}
      </section>
    </div>
  );
}

export default CropSales;
