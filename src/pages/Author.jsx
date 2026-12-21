import React, { useEffect, useState } from "react";
import AuthorBanner from "../images/author_banner.jpg";
import AuthorItems from "../components/author/AuthorItems";
import { Link, useLocation, useParams } from "react-router-dom";
import AuthorImage from "../images/author_thumbnail.jpg";
import { fetchCreatorById, fetchNFTsByAuthor } from "../api/nfts";

const Author = () => {
  const { authorId } = useParams();
  const location = useLocation();
  const [items, setItems] = useState([]);
  const [creator, setCreator] = useState(location.state ?? null);
  const [loading, setLoading] = useState(Boolean(authorId));
  const [error, setError] = useState("");

  useEffect(() => {
    if (!authorId) {
      return undefined;
    }

    let active = true;
    const loadAuthorItems = async () => {
      setLoading(true);
      setError("");
      try {
        const [authorItems, authorDetails] = await Promise.all([
          fetchNFTsByAuthor(authorId),
          fetchCreatorById(authorId),
        ]);
        if (active) {
          setItems(authorItems);
          setCreator(
            authorDetails || authorItems[0] || location.state || null
          );
        }
      } catch (loadError) {
        console.error("Error fetching creator NFTs:", loadError);
        if (active) {
          setError("Unable to load this creator's NFTs.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadAuthorItems();
    return () => {
      active = false;
    };
  }, [authorId, location.state]);

  const authorImage =
    items[0]?.authorImage || location.state?.authorImage || AuthorImage;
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
                      <img
                        src={authorImage}
                        alt={authorName}
                      />

                      <i className="fa fa-check"></i>
                      <div className="profile_name">
                        <h4>
                          {authorName}
                          {authorId ? (
                            <span className="profile_username">
                              Author ID: {authorId}
                            </span>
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
                      <div className="profile_follower">
                        {authorId ? `${items.length} NFTs` : "573 followers"}
                      </div>
                      {!authorId && (
                        <Link to="#" className="btn-main">
                          Follow
                        </Link>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              <div className="col-md-12">
                <div className="de_tab tab_simple">
                  {authorId ? (
                    loading ? (
                      <p>Loading creator NFTs...</p>
                    ) : error ? (
                      <p role="alert">{error}</p>
                    ) : items.length > 0 ? (
                      <AuthorItems items={items} />
                    ) : (
                      <p>No NFTs found for this creator.</p>
                    )
                  ) : (
                    <AuthorItems />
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
