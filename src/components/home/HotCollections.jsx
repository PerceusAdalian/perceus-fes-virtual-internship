import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import Slider from "react-slick";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import Skeleton from "../UI/Skeleton";
import { fetchHotCollections } from "../../api/nfts";

const fetchData = async () => {
  try {
    return await fetchHotCollections();
  } catch (error) {
    console.error("Error fetching hot collections:", error);
    return [];
  }
};

const Arrow = ({ direction, onClick }) => (
  <button
    type="button"
    aria-label={direction === "left" ? "Previous collections" : "Next collections"}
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
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#222" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <polyline points={direction === "left" ? "15 18 9 12 15 6" : "9 18 15 12 9 6"} />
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

const HotCollections = () => {
  const [collections, setCollections] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const getCollections = async () => {
      try {
        const data = await fetchData();
        setCollections(data);
      } finally {
        setLoading(false);
      }
    };
    getCollections();
  }, []);

  return (
    <section id="section-collections" className="no-bottom">
      <div className="container">
        <div className="aos" data-aos="fade-up" data-aos-duration="1000" data-aos-delay="250">
          <div className="row">
            <div className="col-lg-12">
              <div className="text-center">
                <h2>Hot Collections</h2>
                <div className="small-border bg-color-2"></div>
              </div>
            </div>
          </div>
        </div>

        <div className="row">
          <div className="aos" data-aos="fade-up" data-aos-duration="1000" data-aos-delay="500">
              <div style={{ position: "relative", marginTop: 16 }}>
          {loading ? (
            <Slider {...skeletonSettings}>{renderSkeletons(4)}</Slider>
          ) : (
            collections.length > 0 && (
              <Slider {...settings}>
                {collections.map((collection, index) => {
                  const authorPath = collection.authorId
                    ? `/author/${collection.authorId}`
                    : "/author";
                  const authorName = collection.authorName || "Creator";
                  const authorState = {
                    authorImage: collection.authorImage,
                    authorName: collection.authorName,
                  };

                  return (
                    <div key={collection.id ?? index}>
                      <div style={{ padding: "0 8px" }}>
                        <div className="nft_coll">
                          <div className="nft_wrap">
                            <Link
                              to={`/item-details/${collection.nftId}`}
                              state={{ item: collection }}
                            >
                              <img
                                src={collection.nftImage}
                                className="lazy img-fluid"
                                alt=""
                              />
                            </Link>
                          </div>
                          <div
                            className="nft_coll_pp"
                            style={{
                              position: "relative",
                              transform: "translateY(-35%)",
                            }}
                          >
                            <Link to={authorPath} state={authorState}>
                              <img
                                className="lazy pp-coll"
                                src={collection.authorImage}
                                alt={authorName}
                              />
                            </Link>
                            <i className="fa fa-check"></i>
                          </div>
                          <div
                            className="nft_coll_info"
                            style={{
                              textAlign: "center",
                              transform: "translateY(-20%)",
                              marginBottom: "-16px",
                            }}
                          >
                            <Link
                              to={`/item-details/${collection.nftId}`}
                              state={{ item: collection }}
                            >
                              <h4>{collection.title}</h4>
                            </Link>
                            <Link
                              to={`/item-details/${collection.nftId}`}
                              state={{ item: collection }}
                            >
                              <span>ERC-{collection.code}</span>
                            </Link>
                            <div>
                              <Link to={authorPath} state={authorState}>
                                By {authorName}
                              </Link>
                            </div>
                            {collection.authorId != null && (
                              <span className="profile_username">
                                Author ID: {collection.authorId}
                              </span>
                            )}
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
        
      </div>
    </section>
  );
};

export default HotCollections;