import React, { useEffect, useState } from "react";
import AuthorBanner from "../images/author_banner.jpg";
import AuthorItems from "../components/author/AuthorItems";
import { useLocation, useParams } from "react-router-dom";
import AuthorImage from "../images/author_thumbnail.jpg";
import Axios from "axios";
import Skeleton from "../components/UI/Skeleton";

const Author = () => {
  const { authorId } = useParams();
  const location = useLocation();
  const [items, setItems] = useState([]);
  const [creator, setCreator] = useState(location.state ?? null);
  const [loading, setLoading] = useState(Boolean(authorId));
  const [error, setError] = useState("");
  const [isFollowing, setIsFollowing] = useState(false);
  const [copyStatus, setCopyStatus] = useState("");

  useEffect(() => {
    if (!authorId) {
      return undefined;
    }

    let active = true;
    const loadAuthor = async () => {
      setLoading(true);
      setError("");
      setItems([]);
      setCreator(location.state ?? null);
      setIsFollowing(false);
      setCopyStatus("");

      try {
        const response = await Axios.get(
          "https://us-central1-nft-cloud-functions.cloudfunctions.net/authors",
          { params: { author: authorId } }
        );
        const authorData = Array.isArray(response.data)
          ? response.data[0]
          : response.data;
        if (!authorData || typeof authorData !== "object") {
          throw new Error("The author API returned no author data.");
        }

        const collection = Array.isArray(authorData.nftCollection)
          ? authorData.nftCollection
          : [];
        if (active) {
          setCreator(authorData);
          setItems(
            collection.map((item) => ({
              ...item,
              authorId: authorData.authorId ?? authorId,
              authorName: authorData.authorName,
              authorImage: authorData.authorImage,
            }))
          );
        }
      } catch (loadError) {
        console.error("Error fetching author:", loadError);
        if (active) {
          setError("Unable to load this author's page.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadAuthor();
    return () => {
      active = false;
    };
  }, [authorId, location.state]);

  const handleCopyAddress = async () => {
    try {
      await navigator.clipboard.writeText(creator.address);
      setCopyStatus("Address copied");
    } catch (copyError) {
      console.error("Error copying author address:", copyError);
      setCopyStatus("Unable to copy address");
    }
  };

  const followerCount = Number(
    creator?.followers ?? creator?.followerCount ?? (authorId ? 0 : 573)
  );
  const displayedFollowerCount =
    (Number.isFinite(followerCount) ? followerCount : 0) +
    (isFollowing ? 1 : 0);
  const authorImage =
    items[0]?.authorImage || creator?.authorImage || AuthorImage;
  const authorName = authorId
    ? creator?.authorName || items[0]?.authorName || "Creator"
    : "Monica Lucas";

  return (
    <div id="wrapper">
      <div className="no-bottom no-top" id="content">
        <div id="top"></div>

        <section
          id="profile_banner"
          aria-label="section"
          className="text-light"
          data-bgimage="url(images/author_banner.jpg) top"
          style={{ background: `url(${AuthorBanner}) top` }}
        ></section>

        <section aria-label="section">
          <div className="container">
            <div className="row">
              <div className="col-md-12">
                <div className="d_profile de-flex">
                  <div className="de-flex-col">
                    <div className="profile_avatar">
                      {loading ? (
                        <Skeleton
                          width={150}
                          height={150}
                          borderRadius="50%"
                        />
                      ) : (
                        <>
                          <img src={authorImage} alt={authorName} />
                          <i className="fa fa-check"></i>
                        </>
                      )}
                      <div className="profile_name">
                        <h4>
                          {loading ? (
                            <Skeleton width={180} height={26} />
                          ) : (
                            authorName
                          )}
                          {loading ? (
                            <Skeleton
                              width={120}
                              height={16}
                              style={{ marginTop: 8 }}
                            />
                          ) : authorId ? (
                            <>
                              {creator?.tag && (
                                <span className="profile_username">
                                  @{creator.tag}
                                </span>
                              )}
                              {creator?.address && (
                                <span
                                  className="profile_wallet"
                                  style={{
                                    display: "flex",
                                    alignItems: "center",
                                    gap: 8,
                                  }}
                                >
                                  <span>
                                    {creator.address.slice(0, 10)}...
                                  </span>
                                  <button
                                    type="button"
                                    onClick={handleCopyAddress}
                                    title="Copy full address"
                                    style={{
                                      cursor: "pointer",
                                      border: "none",
                                      borderRadius: "8px",
                                      padding: "4px 8px",
                                      transform: "scale(0.8)",
                                    }}
                                  >
                                    {copyStatus === "Address copied"
                                      ? "Copied"
                                      : "Copy"}
                                  </button>
                                </span>
                              )}
                              {copyStatus === "Unable to copy address" && (
                                <span role="alert">{copyStatus}</span>
                              )}
                            </>
                          ) : (
                            <>
                              <span className="profile_username">
                                @monicaaaa
                              </span>
                              <span id="wallet" className="profile_wallet">
                                UDHUHWudhwd78wdt7edb32uidbwyuidhg7wUHIFUHWewiqdj87dy7
                              </span>
                              <button id="btn_copy" title="Copy Text">
                                Copy
                              </button>
                            </>
                          )}
                        </h4>
                      </div>
                    </div>
                  </div>
                  <div className="profile_follow de-flex">
                    <div className="de-flex-col">
                      <div
                        className="profile_follower"
                        style={{ color: "#888" }}
                      >
                        {loading ? (
                          <Skeleton width={96} height={18} />
                        ) : (
                          `${displayedFollowerCount} followers`
                        )}
                      </div>
                      {loading ? (
                        <Skeleton
                          width={90}
                          height={42}
                          borderRadius="4px"
                          style={{ marginTop: 8 }}
                        />
                      ) : (
                        <button
                          type="button"
                          className="btn-main"
                          aria-pressed={isFollowing}
                          onClick={() => setIsFollowing((following) => !following)}
                          style={{
                            color: "#fff",
                            border: 0,
                            cursor: "pointer",
                          }}
                        >
                          {isFollowing ? "Following" : "Follow"}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              <div className="col-md-12">
                <div className="de_tab tab_simple">
                  {error ? (
                    <p role="alert">{error}</p>
                  ) : loading ? (
                    <AuthorItems loading />
                  ) : authorId && items.length === 0 ? (
                    <p>No NFTs found for this author.</p>
                  ) : (
                    <AuthorItems items={authorId ? items : undefined} />
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default Author;
