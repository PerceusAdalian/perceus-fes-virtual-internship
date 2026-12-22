import React, {useState, useEffect} from "react";
import { Link } from "react-router-dom";
import AuthorImage from "../../images/author_thumbnail.jpg";
import Skeleton from "../UI/Skeleton";
import Axios from "axios";

const fetchData = async () => {
  try {
    const response = await Axios.get(
      "https://us-central1-nft-cloud-functions.cloudfunctions.net/topSellers"
    );
    return response.data;
  } catch (error) {
    console.error("Error fetching top sellers:", error);
    return [];
  }
};

const renderSkeletons = (count) =>
  new Array(count).fill(0).map((_, index) => (
    <div key={index} className="author_list_pp">
      <Skeleton width={50} height={50} borderRadius="50%" />
      <Skeleton width={100} height={20} style={{ marginTop: 8 }} />
    </div>
  ));

const TopSellers = () => {
  const [sellers, setSellers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const getSellers = async () => {
      const data = await fetchData();
      setSellers(data);
      setLoading(false);
    };
    getSellers();
  }, []);

  if (loading) {
    return (
      <section id="section-popular" className="pb-5">
        <div className="container">
        <div className="aos" data-aos="fade-up" data-aos-duration="1000" data-aos-delay="250">
          <div className="row">
            <div className="col-lg-12">
              <div className="text-center">
                <h2>Top Sellers</h2>
                <div className="small-border bg-color-2"></div>
              </div>
            </div>
            <div className="col-md-12">
              <ol className="author_list">{renderSkeletons(12)}</ol>
            </div>
          </div>
        </div>
        </div>
      </section>
    );
  }

  return (
    <section id="section-popular" className="pb-5">
      <div className="container">
        <div className="aos" data-aos="fade-up" data-aos-duration="1000" data-aos-delay="250">
          <div className="row">
            <div className="col-lg-12">
              <div className="text-center">
                <h2>Top Sellers</h2>
                <div className="small-border bg-color-2"></div>
              </div>
            </div>
          </div>
        </div>
        <div className="aos" data-aos="fade-up" data-aos-duration="1000" data-aos-delay="250">
          <div className="col-md-12">
            <ol className="author_list">
              {sellers.map((seller, index) => {
                const authorPath = seller.authorId
                  ? `/author/${seller.authorId}`
                  : "/author";
                const authorName = seller.authorName || "Creator";
                const authorState = {
                  authorImage: seller.authorImage,
                  authorName: seller.authorName,
                };

                return (
                  <li key={seller.id ?? index}>
                    <div className="author_list_pp">
                      <Link
                        to={authorPath}
                        state={authorState}
                      >
                        <img
                          className="lazy pp-author"
                          src={seller.authorImage || AuthorImage}
                          alt={`${authorName}'s profile`}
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
                      {seller.authorId != null && (
                        <span className="profile_username">
                          Author ID: {seller.authorId}
                        </span>
                      )}
                      <span>{seller.price} ETH</span>
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
};

export default TopSellers;
