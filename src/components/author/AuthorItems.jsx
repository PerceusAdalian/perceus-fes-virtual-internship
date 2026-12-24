import React from "react";
import { Link, useNavigate } from "react-router-dom";
import AuthorImage from "../../images/author_thumbnail.jpg";
import nftImage from "../../images/nftImage.jpg";
import Skeleton from "../UI/Skeleton";

const AuthorItems = ({ items, loading = false }) => {
  const navigate = useNavigate();

  if (loading) {
    return (
      <div className="de_tab_content">
        <div className="tab-1">
          <div className="row" aria-label="Loading NFTs">
            {Array.from({ length: 8 }, (_, index) => (
              <div
                className="col-lg-3 col-md-6 col-sm-6 col-xs-12"
                key={index}
              >
                <div className="nft__item">
                  <Skeleton width="100%" height={240} borderRadius="8px" />
                  <div className="nft__item_info">
                    <Skeleton width="70%" height={20} />
                    <Skeleton
                      width="35%"
                      height={16}
                      style={{ marginTop: 12 }}
                    />
                    <Skeleton
                      width="60%"
                      height={16}
                      style={{ marginTop: 12 }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  const authorItems =
    items ||
    new Array(8).fill(null).map((_, index) => ({
      id: index,
      authorImage: AuthorImage,
      nftImage,
      title: "Pinky Ocean",
      authorName: "Monica Lucas",
      price: 2.52,
      likes: 97,
    }));

  return (
    <div className="de_tab_content">
      <div className="tab-1">
        <div className="row">
          {authorItems.map((item) => {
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
                className="col-lg-3 col-md-6 col-sm-6 col-xs-12"
                key={item.id}
              >
                <div className="nft__item">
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
                        alt={authorName}
                      />
                      <i className="fa fa-check"></i>
                    </Link>
                  </div>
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
                        src={item.nftImage || nftImage}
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
                      {item.price != null ? `${item.price} ETH` : "Not listed"}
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
                      <i className="fa fa-heart"></i>
                      <span>{item.likes ?? "N/A"}</span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default AuthorItems;
