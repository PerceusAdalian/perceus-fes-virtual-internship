import React, { useEffect, useState } from "react";
import EthImage from "../images/ethereum.svg";
import { Link, useLocation, useParams } from "react-router-dom";
import AuthorImage from "../images/author_thumbnail.jpg";
import nftImage from "../images/nftImage.jpg";
import { fetchNFTById } from "../api/nfts";
import Axios from "axios";

const ItemDetails = () => {
  const { nftId } = useParams();
  const location = useLocation();
  const routeItem = location.state?.item;
  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(Boolean(nftId));
  const [error, setError] = useState("");
  const [owner, setOwner] = useState(null);
  const [ownerLoading, setOwnerLoading] = useState(false);
  const [ownerError, setOwnerError] = useState("");
  const ownerId = item?.ownerId ?? item?.authorId;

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
        authorId: null,
        expiryDate: null,
      });
      setLoading(false);
      return undefined;
    }

    let active = true;
    const loadItem = async () => {
      const stateItemMatches = String(routeItem?.nftId) === String(nftId);
      const hasFullDetails =
        stateItemMatches &&
        routeItem.price != null &&
        routeItem.likes != null;

      if (hasFullDetails) {
        setItem(routeItem);
        setLoading(false);
        return;
      }

      setLoading(true);
      setError("");
      try {
        const apiItem = await fetchNFTById(nftId);
        if (active) {
          setItem(
            apiItem
              ? { ...(stateItemMatches ? routeItem : {}), ...apiItem }
              : stateItemMatches
                ? routeItem
                : null
          );
        }
      } catch (loadError) {
        console.error("Error fetching NFT details:", loadError);
        if (active) {
          setError("Unable to load this NFT.");
          setItem(stateItemMatches ? routeItem : null);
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

  useEffect(() => {
    if (ownerId == null) {
      setOwner(null);
      setOwnerLoading(false);
      setOwnerError("");
      return undefined;
    }

    let active = true;
    const loadOwner = async () => {
      setOwnerLoading(true);
      setOwnerError("");
      try {
        const response = await Axios.get(
          "https://us-central1-nft-cloud-functions.cloudfunctions.net/authors",
          { params: { author: ownerId } }
        );
        const ownerData = Array.isArray(response.data)
          ? response.data[0]
          : response.data;
        if (!ownerData || typeof ownerData !== "object") {
          throw new Error("The author API returned no owner data.");
        }
        if (active) {
          setOwner(ownerData);
        }
      } catch (loadError) {
        console.error("Error fetching NFT owner:", loadError);
        if (active) {
          setOwnerError("Unable to load owner information.");
          setOwner(null);
        }
      } finally {
        if (active) {
          setOwnerLoading(false);
        }
      }
    };

    loadOwner();
    return () => {
      active = false;
    };
  }, [ownerId, item?.nftId]);

  if (loading) {
    return <main className="container mt90">Loading NFT details...</main>;
  }

  if (!item) {
    return (
      <main className="container mt90" role="alert">
        {error || "NFT not found."}
      </main>
    );
  }

  const authorPath = item.authorId ? `/author/${item.authorId}` : "/author";
  const authorName =
    item.authorName || (item.authorId ? "Creator" : "Monica Lucas");
  const authorState = {
    authorImage: item.authorImage,
    authorName: item.authorName,
  };
  const ownerPath = owner?.authorId
    ? `/author/${owner.authorId}`
    : `/author/${ownerId}`;
  const ownerName = owner?.authorName || item.ownerName || "Owner";
  const ownerState = {
    authorImage: owner?.authorImage || item.ownerImage,
    authorName: owner?.authorName || item.ownerName,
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
                    <div className="item_info_like">
                      <i className="fa fa-heart" aria-hidden="true"></i>
                      {item.likes ?? "N/A"}
                    </div>
                  </div>
                  <p>NFT #{item.nftId}</p>
                  {item.code != null && <p>Collection code: ERC-{item.code}</p>}
                  <div className="de_tab tab_simple">
                    <div className="de_tab_content">
                      {ownerId != null && (
                        <>
                          <h6>Owner</h6>
                          {ownerLoading ? (
                            <p>Loading owner information...</p>
                          ) : ownerError ? (
                            <p role="alert">{ownerError}</p>
                          ) : (
                            <div className="item_author">
                              <div className="author_list_pp">
                                <Link
                                  to={ownerPath}
                                  state={ownerState}
                                  title={`${ownerName} (Owner ID: ${
                                    owner?.authorId ?? ownerId
                                  })`}
                                >
                                  <img
                                    className="lazy"
                                    src={owner?.authorImage || item.ownerImage || AuthorImage}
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
                                  Owner ID: {owner?.authorId ?? ownerId}
                                </span>
                              </div>
                            </div>
                          )}
                          <div className="spacer-20"></div>
                        </>
                      )}
                      <h6>Creator</h6>
                      <div className="item_author">
                        <div className="author_list_pp">
                          <Link
                            to={authorPath}
                            state={authorState}
                          >
                            <img
                              className="lazy"
                              src={item.authorImage || AuthorImage}
                              alt={authorName}
                            />
                            <i className="fa fa-check"></i>
                          </Link>
                        </div>
                        <div className="author_list_info">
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
                    <div className="spacer-20"></div>
                    <h6>Expiration</h6>
                    <span>{expiresAt}</span>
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
