import Axios from "axios";

const API_BASE =
  "https://us-central1-nft-cloud-functions.cloudfunctions.net";

export const fetchNewItems = async () => {
  const response = await Axios.get(`${API_BASE}/newItems`);
  return response.data;
};

const fetchHotCollections = async () => {
  const response = await Axios.get(`${API_BASE}/hotCollections`);
  return response.data;
};

const fetchCatalog = async () => {
  const [newItems, hotCollections] = await Promise.all([
    fetchNewItems(),
    fetchHotCollections(),
  ]);
  return [...hotCollections, ...newItems].reduce((itemsById, item) => {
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
