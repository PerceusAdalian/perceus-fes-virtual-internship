import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Slider from "react-slick";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import Skeleton from "../UI/Skeleton";
import { fetchNewItems } from "../../api/nfts";

const getRemainingSeconds = (expiryDate) => {
  const expiryTime = Number(expiryDate);
  if (!Number.isFinite(expiryTime)) {
    return 0;
  }
  return Math.max(0, Math.ceil((expiryTime - Date.now()) / 1000));
};

const Countdown = ({ expiryDate }) => {
  const [remainingSeconds, setRemainingSeconds] = useState(() =>
    getRemainingSeconds(expiryDate)
  );

  useEffect(() => {
    if (expiryDate == null) {
      return undefined;
    }

    const updateCountdown = () => {
      setRemainingSeconds(getRemainingSeconds(expiryDate));
    };
    updateCountdown();

    const intervalId = window.setInterval(updateCountdown, 1000);
    return () => window.clearInterval(intervalId);
  }, [expiryDate]);

  if (expiryDate == null) {
    return <div className="de_countdown">No expiration</div>;
  }

  if (remainingSeconds === 0) {
    return <div className="de_countdown">Expired</div>;
  }

  const days = Math.floor(remainingSeconds / 86400);
  const hours = Math.floor((remainingSeconds % 86400) / 3600);
  const minutes = Math.floor((remainingSeconds % 3600) / 60);
  const seconds = remainingSeconds % 60;

  return (
    <div className="de_countdown" aria-live="off">
      <i className="fa fa-clock-o" aria-hidden="true"></i>{" "}
      {days > 0 ? `${days}d ` : ""}
      {hours}h {minutes}m {seconds}s
    </div>
  );
};

const Arrow = ({ direction, onClick }) => (
  <button
    type="button"
    aria-label={direction === "left" ? "Previous items" : "Next items"}
    onClick={onClick}
    style={{
      position: "absolute",
      top: "50%",
      transform: "translateY(-50%)",
      [direction]: -16,
      zIndex: 2,
      width: 40,
      height: 40,
      borderRadius: "50%",
      border: "none",
      background: "#fff",
      boxShadow: "0 2px 10px rgba(0,0,0,0.25)",
      cursor: "pointer",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
    }}
  >
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="#222"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <polyline
        points={direction === "left" ? "15 18 9 12 15 6" : "9 18 15 12 9 6"}
      />
    </svg>
  </button>
);

const settings = {
  dots: false,
  infinite: true,
  speed: 500,
  slidesToShow: 4,
  slidesToScroll: 1,
  prevArrow: <Arrow direction="left" />,
  nextArrow: <Arrow direction="right" />,
  responsive: [
    { breakpoint: 1024, settings: { slidesToShow: 3 } },
    { breakpoint: 600, settings: { slidesToShow: 2 } },
    { breakpoint: 480, settings: { slidesToShow: 1 } },
  ],
};

const skeletonSettings = {
  ...settings,
  infinite: false,
  arrows: false,
  swipe: false,
  draggable: false,
};

const renderSkeletons = (count) =>
  Array.from({ length: count }, (_, i) => (
    <div key={i}>
      <div style={{ padding: "0 8px" }}>
        <div className="nft_coll">
          <div className="nft_wrap">
            <Skeleton width="100%" height="200px" borderRadius="8px" />
          </div>
          <div
            className="nft_coll_pp"
            style={{ position: "relative", transform: "translateY(-35%)" }}
          >
            <Skeleton width="50px" height="50px" borderRadius="50%" />
          </div>
          <div
            className="nft_coll_info"
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 8,
              transform: "translateY(-20%)",
              marginBottom: "-16px",
            }}
          >
            <Skeleton width="60%" height="20px" borderRadius="4px" />
            <Skeleton width="40%" height="16px" borderRadius="4px" />
          </div>
        </div>
      </div>
    </div>
  ));

const NewItems = () => {
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const getItems = async () => {
      try {
        const data = await fetchNewItems();
        setItems(data);
      } catch (loadError) {
        console.error("Error fetching new items:", loadError);
        setError("Unable to load new items.");
      } finally {
        setLoading(false);
      }
    };
    getItems();
  }, []);

  return (
    <section id="section-items" className="no-bottom">
      <div className="container">
        <div className="aos" data-aos="fade-up" data-aos-duration="1000" data-aos-delay="250">
          <div className="row">
            <div className="col-lg-12">
              <div className="text-center">
                <h2>New Items</h2>
                <div className="small-border bg-color-2"></div>
              </div>
            </div>
          </div>
        </div>

        <div className="aos" data-aos="fade-up" data-aos-duration="1000" data-aos-delay="500">
        
          <div style={{ position: "relative", marginTop: 16 }}>
            {loading ? (
              <Slider {...skeletonSettings}>{renderSkeletons(4)}</Slider>
            ) : error ? (
              <p role="alert">{error}</p>
            ) : (
              items.length > 0 && (
                <Slider {...settings}>
                  {items.map((item) => {
                    const itemPath = `/item-details/${item.nftId}`;
                    const authorPath = item.authorId
                      ? `/author/${item.authorId}`
                      : "/author";
                    const authorName = item.authorName || "Creator";
                    const authorState = {
                      authorImage: item.authorImage,
                      authorName: item.authorName,
                    };

                    return (
                      <div key={item.id}>
                        <div style={{ padding: "0 8px" }}>
                          <div className="nft__item">
                            <div className="author_list_pp">
                              <Link
                                to={authorPath}
                                state={authorState}
                                data-bs-toggle="tooltip"
                                data-bs-placement="top"
                                title={
                                  item.authorId != null
                                    ? `${authorName} (Author ID: ${item.authorId})`
                                    : authorName
                                }
                              >
                                <img
                                  className="lazy"
                                  src={item.authorImage}
                                  alt={authorName}
                                />
                                <i className="fa fa-check"></i>
                              </Link>
                            </div>
                            <Countdown expiryDate={item.expiryDate} />

                            <div className="nft__item_wrap">
                              <div className="nft__item_extra">
                                <div className="nft__item_buttons">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      navigate(itemPath, { state: { item } })
                                    }
                                  >
                                    Buy Now
                                  </button>
                                  <div className="nft__item_share">
                                    <h4>Share</h4>
                                    <a href="/" target="_blank" rel="noreferrer">
                                      <i className="fa fa-facebook fa-lg"></i>
                                    </a>
                                    <a href="/" target="_blank" rel="noreferrer">
                                      <i className="fa fa-twitter fa-lg"></i>
                                    </a>
                                    <a href="/" target="_blank" rel="noreferrer">
                                      <i className="fa fa-envelope fa-lg"></i>
                                    </a>
                                  </div>
                                </div>
                              </div>

                              <Link to={itemPath} state={{ item }}>
                                <img
                                  src={item.nftImage}
                                  className="lazy nft__item_preview"
                                  alt={item.title}
                                />
                              </Link>
                            </div>
                            <div className="nft__item_info">
                              <Link to={itemPath} state={{ item }}>
                                <h4>{item.title}</h4>
                              </Link>
                              <div className="nft__item_price">
                                {item.price} ETH
                              </div>
                              <div className="nft__item_author">
                                By{" "}
                                <Link to={authorPath} state={authorState}>
                                  {authorName}
                                </Link>
                                {item.authorId != null && (
                                  <span className="profile_username">
                                    Author ID: {item.authorId}
                                  </span>
                                )}
                              </div>
                              <div className="nft__item_like">
                                <i className="fa fa-heart" aria-hidden="true"></i>
                                <span>{item.likes}</span>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </Slider>
              )
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default NewItems;
