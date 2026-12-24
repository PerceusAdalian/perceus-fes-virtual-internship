import React, { useEffect, useState } from "react";
import SubHeader from "../images/subheader.jpg";
import ExploreItems from "../components/explore/ExploreItems";
import { fetchExploreItems } from "../api/nfts";
import { useSearchParams } from "react-router-dom";

const MIN_SKELETON_DURATION_MS = 200;
const supportedFilters = [
  "price_low_to_high",
  "price_high_to_low",
  "likes_high_to_low",
];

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

const Explore = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedFilter = searchParams.get("filter") || "";
  const filter = supportedFilters.includes(requestedFilter)
    ? requestedFilter
    : "";

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadedFilter, setLoadedFilter] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    const requestStartedAt = Date.now();
    const getItems = async () => {
      setLoading(true);
      setError("");
      try {
        const exploreItems = await fetchExploreItems(filter);
        if (active) {
          setItems(exploreItems);
        }
      } catch (loadError) {
        console.error("Error fetching explore items:", loadError);
        if (active) {
          setError("Unable to load explore items.");
        }
      } finally {
        const remainingLoadingTime = Math.max(
          0,
          MIN_SKELETON_DURATION_MS - (Date.now() - requestStartedAt)
        );
        if (remainingLoadingTime > 0) {
          await new Promise((resolve) =>
            window.setTimeout(resolve, remainingLoadingTime)
          );
        }
        if (active) {
          setLoadedFilter(filter);
          setLoading(false);
        }
      }
    };

    getItems();
    return () => {
      active = false;
    };
  }, [filter]);
  const showLoading = loading || loadedFilter !== filter;

  const handleFilterChange = (nextFilter) => {
    const nextSearchParams = new URLSearchParams(searchParams);
    if (nextFilter) {
      nextSearchParams.set("filter", nextFilter);
    } else {
      nextSearchParams.delete("filter");
    }
    setSearchParams(nextSearchParams);
  };

  return (
    <div id="wrapper">
      <div className="no-bottom no-top" id="content">
        <div id="top"></div>

        <section
          id="subheader"
          className="text-light"
          style={{ background: `url("${SubHeader}") top` }}
        >
          <div className="aos" data-aos="fade-up" data-aos-duration="450" data-aos-delay="50">
            <div className="center-y relative text-center">
              <div className="container">
                <div className="row">
                  <div className="col-md-12 text-center">
                    <h1>Explore</h1>
                  </div>
                  <div className="clearfix"></div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section aria-label="section">
          <div className="container">
            <div className="row">
              <ExploreItems
                items={items}
                loading={showLoading}
                error={error}
                filter={filter}
                onFilterChange={handleFilterChange}
                Countdown={Countdown}
              />
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default Explore;
