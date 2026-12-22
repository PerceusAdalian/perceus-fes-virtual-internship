import React, { useEffect, useState } from "react";
import EthImage from "../images/ethereum.svg";
import { Link, useLocation, useParams } from "react-router-dom";
import AuthorImage from "../images/author_thumbnail.jpg";
import nftImage from "../images/nftImage.jpg";
import Axios from "axios";
import Skeleton from "../components/UI/Skeleton";

const ItemDetails = () => {
  const { nftId } = useParams();
  const location = useLocation();
  const routeItem = location.state?.item;
  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(Boolean(nftId));
  const [error, setError] = useState("");

  useEffect(() => {
    window.scrollTo(0, 0);

    if (!nftId) {
      setItem({
        nftId: "194",
        title: "Rainbow Style",
        nftImage,
        authorImage: AuthorImage,
        price: 1.85,
        likes: 74,
        creatorId: null,
        expiryDate: null,
      });
      setLoading(false);
      return undefined;
    }

    let active = true;
    const loadItem = async () => {
      const stateItemMatches = String(routeItem?.nftId) === String(nftId);
      setLoading(true);
      setError("");
      setItem(null);
      try {
        const response = await Axios.get(
          "https://us-central1-nft-cloud-functions.cloudfunctions.net/itemDetails",
          { params: { nftId } }
        );
        const apiItem = response.data;
        if (
          !apiItem ||
          typeof apiItem !== "object" ||
          Array.isArray(apiItem) ||
          apiItem.nftId == null
        ) {
          throw new Error("The item details API returned no item data.");
        }

        if (active) {
          setItem(
            { ...(stateItemMatches ? routeItem : {}), ...apiItem }
          );
        }
      } catch (loadError) {
        console.error("Error fetching NFT details:", loadError);
        if (active) {
          setError("Unable to load this NFT.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadItem();
    return () => {
      active = false;
    };
  }, [nftId, routeItem]);

  if (loading) {
    return (
      <main className="container mt90" aria-label="Loading NFT details">
        <div className="row">
          <div className="col-md-6 text-center">
            <Skeleton
              width="100%"
              height={440}
              borderRadius="8px"
              style={{ maxWidth: 520 }}
            />
          </div>
          <div className="col-md-6">
            <Skeleton width="70%" height={34} />
            <Skeleton
              width={100}
              height={18}
              style={{ marginTop: 16 }}
            />
            <Skeleton
              width="90%"
              height={16}
              style={{ marginTop: 24 }}
            />
            <Skeleton
              width="80%"
              height={16}
              style={{ marginTop: 8 }}
            />
            {[0, 1].map((profile) => (
              <div
                key={profile}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 16,
                  marginTop: 32,
                }}
              >
                <Skeleton width={50} height={50} borderRadius="50%" />
                <div>
                  <Skeleton width={120} height={18} />
                  <Skeleton
                    width={100}
                    height={14}
                    style={{ marginTop: 8 }}
                  />
                </div>
              </div>
            ))}
            <Skeleton
              width={140}
              height={20}
              style={{ marginTop: 32 }}
            />
            <Skeleton
              width={120}
              height={18}
              style={{ marginTop: 24 }}
            />
          </div>
        </div>
      </main>
    );
  }

  if (!item) {
    return (
      <main className="container mt90" role="alert">
        {error || "NFT not found."}
      </main>
    );
  }

  const creatorId = item.creatorId ?? item.authorId;
  const creatorPath = creatorId != null ? `/author/${creatorId}` : "/author";
  const creatorName =
    item.creatorName ||
    item.authorName ||
    (creatorId != null ? "Creator" : "Monica Lucas");
  const creatorImage =
    item.creatorImage || item.authorImage || AuthorImage;
  const creatorState = {
    authorImage: creatorImage,
    authorName: creatorName,
  };
  const ownerId = item.ownerId;
  const ownerPath = ownerId != null ? `/author/${ownerId}` : "/author";
  const ownerName = item.ownerName || "Owner";
  const ownerState = {
    authorImage: item.ownerImage || AuthorImage,
    authorName: ownerName,
  };
  const expiresAt =
    item.expiryDate == null
      ? "No expiration"
      : new Date(Number(item.expiryDate)).toLocaleString();

  return (
    <div id="wrapper">
      <div className="no-bottom no-top" id="content">
        <div id="top"></div>
        <section aria-label="section" className="mt90 sm-mt-0">
          <div className="container">
            <div className="row">
              <div className="col-md-6 text-center">
                <img
                  src={item.nftImage || nftImage}
                  className="img-fluid img-rounded mb-sm-30 nft-image"
                  alt={item.title}
                />
              </div>
              <div className="col-md-6">
                <div className="item_info">
                  <h2>{item.title}</h2>
                  <div className="item_info_counts">
                    <div className="item_info_views">
                      <i className="fa fa-eye" aria-hidden="true"></i>
                      {item.views ?? "N/A"}
                    </div>
                    <div className="item_info_like">
                      <i className="fa fa-heart" aria-hidden="true"></i>
                      {item.likes ?? "N/A"}
                    </div>
                  </div>
                  {item.description && <p>{item.description}</p>}
                  <div className="de_tab tab_simple">
                    <div className="de_tab_content">
                      {ownerId != null && (
                        <>
                          <h6>Owner</h6>
                          <div className="item_author">
                            <div className="author_list_pp">
                              <Link
                                to={ownerPath}
                                state={ownerState}
                                title={`${ownerName} (Owner ID: ${ownerId})`}
                              >
                                <img
                                  className="lazy"
                                  src={item.ownerImage || AuthorImage}
                                  alt={ownerName}
                                />
                                <i className="fa fa-check"></i>
                              </Link>
                            </div>
                            <div className="author_list_info">
                              <Link to={ownerPath} state={ownerState}>
                                {ownerName}
                              </Link>
                              <span className="profile_username">
                                Owner ID: {ownerId}
                              </span>
                            </div>
                          </div>
                          <div className="spacer-20"></div>
                        </>
                      )}
                      <h6>Creator</h6>
                      <div className="item_author">
                        <div className="author_list_pp">
                          <Link
                            to={creatorPath}
                            state={creatorState}
                          >
                            <img
                              className="lazy"
                              src={creatorImage}
                              alt={creatorName}
                            />
                            <i className="fa fa-check"></i>
                          </Link>
                        </div>
                        <div className="author_list_info">
                          <Link
                            to={creatorPath}
                            state={creatorState}
                          >
                            {creatorName}
                          </Link>
                          {creatorId != null && (
                            <span className="profile_username">
                              Creator ID: {creatorId}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="spacer-40"></div>
                    <h6>Price</h6>
                    <div className="nft-item-price">
                      <img src={EthImage} alt="" />
                      <span>
                        {item.price != null ? `${item.price} ETH` : "Not listed"}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default ItemDetails;
