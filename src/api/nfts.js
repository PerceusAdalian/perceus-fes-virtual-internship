import Axios from "axios";

const API_BASE =
  "https://us-central1-nft-cloud-functions.cloudfunctions.net";

export const fetchTopSellers = async () => {
  const response = await Axios.get(`${API_BASE}/topSellers`);
  return response.data;
};

const addCreatorNames = (items, sellers) => {
  const namesByAuthorId = new Map(
    sellers.map((seller) => [String(seller.authorId), seller.authorName])
  );

  return items.map((item) => ({
    ...item,
    authorName:
      item.authorName || namesByAuthorId.get(String(item.authorId)) || null,
  }));
};

const fetchItemsWithCreatorNames = async (endpoint, filter = "") => {
  const [itemsResponse, sellers] = await Promise.all([
    Axios.get(`${API_BASE}/${endpoint}`, {
      params: filter ? { filter } : {},
    }),
    fetchTopSellers(),
  ]);
  return addCreatorNames(itemsResponse.data, sellers);
};

export const fetchNewItems = () => fetchItemsWithCreatorNames("newItems");

export const fetchExploreItems = (filter) =>
  fetchItemsWithCreatorNames("explore", filter);

export const fetchHotCollections = () =>
  fetchItemsWithCreatorNames("hotCollections");

export const fetchCreatorById = async (authorId) => {
  const sellers = await fetchTopSellers();
  return (
    sellers.find(
      (seller) => String(seller.authorId) === String(authorId)
    ) ?? null
  );
};

const fetchCatalog = async () => {
  const [newItemsResponse, hotCollectionsResponse, sellers] =
    await Promise.all([
      Axios.get(`${API_BASE}/newItems`),
      Axios.get(`${API_BASE}/hotCollections`),
      fetchTopSellers(),
    ]);
  return addCreatorNames(
    [...hotCollectionsResponse.data, ...newItemsResponse.data],
    sellers
  ).reduce((itemsById, item) => {
    const id = String(item.nftId);
    itemsById.set(id, { ...itemsById.get(id), ...item });
    return itemsById;
  }, new Map()).values();
};

export const fetchNFTById = async (nftId) => {
  const items = await fetchCatalog();
  return [...items].find((item) => String(item.nftId) === String(nftId)) ?? null;
};

export const fetchNFTsByAuthor = async (authorId) => {
  const items = await fetchCatalog();
  return [...items].filter(
    (item) => String(item.authorId) === String(authorId)
  );
};
