import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AuthorImage from "../../images/author_thumbnail.jpg";
import nftImage from "../../images/nftImage.jpg";
import Skeleton from "../UI/Skeleton";

const cardColumnStyle = {
  display: "block",
  backgroundSize: "cover",
  padding: 8,
  boxSizing: "border-box",
};
const cardStyle = { margin: 8 };

const renderSkeletons = (count) =>
  Array.from({ length: count }, (_, index) => (
    <div
      key={index}
      className="d-item col-lg-3 col-md-6 col-sm-6 col-xs-12"
      style={cardColumnStyle}
    >
      <div className="nft__item" style={cardStyle}>
        <div className="author_list_pp">
          <Skeleton width={50} height={50} borderRadius="50%" />
        </div>
        <div className="de_countdown">
          <Skeleton width="45%" height={14} borderRadius={4} />
        </div>
        <div className="nft__item_wrap">
          <Skeleton
            width="100%"
            height={200}
            style={{ display: "block" }}
          />
        </div>
        <div className="nft__item_info">
          <h4>
            <Skeleton width="78%" height={22} />
          </h4>
          <div className="nft__item_price">
            <Skeleton width="42%" height={18} />
          </div>
          <div className="nft__item_author">
            By <Skeleton width="40%" height={16} />
            <span className="profile_username">
              <Skeleton width="54%" height={14} />
            </span>
          </div>
          <div className="nft__item_like">
            <i className="fa fa-heart" aria-hidden="true"></i>{" "}
            <Skeleton width="28%" height={14} />
          </div>
        </div>
      </div>
    </div>
  ));

const ExploreItems = ({
  items,
  loading,
  error,
  filter,
  onFilterChange,
  Countdown,
}) => {
  const navigate = useNavigate();
  const [visibleCount, setVisibleCount] = useState(8);

  useEffect(() => {
    setVisibleCount(8);
  }, [filter]);

  if (loading) {
    return renderSkeletons(8);
  }

  if (error) {
    return (
      <p className="col-md-12" role="alert">
        {error}
      </p>
    );
  }

  if (items.length === 0) {
    return <p className="col-md-12">No items found.</p>;
  }

  return (
    <>
      <div className="col-md-12">
        <div className="aos" data-aos="fade-right" data-aos-duration="450" data-aos-delay="50">
          <select
            id="filter-items"
            value={filter}
            onChange={(event) => onFilterChange(event.target.value)}
          >
            <option value="">Default</option>
            <option value="price_low_to_high">Price, Low to High</option>
            <option value="price_high_to_low">Price, High to Low</option>
            <option value="likes_high_to_low">Most liked</option>
          </select>
        </div>
      </div>
      {items.slice(0, visibleCount).map((item, index) => {
        const itemPath = item.nftId
          ? `/item-details/${item.nftId}`
          : "/item-details";
        const authorPath = item.authorId
          ? `/author/${item.authorId}`
          : "/author";
        const authorName = item.authorName || "Creator";
        const authorState = {
          authorImage: item.authorImage,
          authorName: item.authorName,
        };

        return (
          <div
            key={item.id ?? item.nftId ?? index}
            className="d-item col-lg-3 col-md-6 col-sm-6 col-xs-12 aos"
            style={cardColumnStyle}
            data-aos="fade-up"
            data-aos-duration="450"
            data-aos-delay={50 + index * 100}
          >
            <div className="nft__item" style={cardStyle}>
              <div className="author_list_pp">
                <Link
                  to={authorPath}
                  state={authorState}
                  title={
                    item.authorId != null
                      ? `${authorName} (Author ID: ${item.authorId})`
                      : authorName
                  }
                >
                  <img
                    className="lazy"
                    src={item.authorImage || AuthorImage}
                    alt={
                      item.authorId != null
                        ? `${authorName}, Author ID ${item.authorId}`
                        : authorName
                    }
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
                  </div>
                </div>
                <Link to={itemPath} state={{ item }}>
                  <img
                    src={item.nftImage || nftImage}
                    className="lazy nft__item_preview"
                    alt={item.title || "NFT"}
                  />
                </Link>
              </div>
              <div className="nft__item_info">
                <Link to={itemPath} state={{ item }}>
                  <h4>{item.title}</h4>
                </Link>
                <div className="nft__item_price">
                  {item.price != null ? `${item.price} ETH` : "Not listed"}
                </div>
                <div className="nft__item_author">
                  By{" "}
                  <Link
                    to={authorPath}
                    state={authorState}
                  >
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
                  <span>{item.likes ?? "N/A"}</span>
                </div>
              </div>
            </div>
          </div>
        );
      })}
      {visibleCount < items.length && (
        <div className="col-md-12 text-center">
          <button
            type="button"
            id="loadmore"
            className="btn-main lead"
            onClick={() => setVisibleCount((count) => count + 4)}
          >
            Load more
          </button>
        </div>
      )}
    </>
  );
};

export default ExploreItems;
