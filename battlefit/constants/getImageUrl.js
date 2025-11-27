// constants/getImageUrl.js
import { API_URL } from "./api";

export const getImageUrl = (path) => {
    if (!path) return null;
    if (path.startsWith("http")) return path;
    if (path.startsWith("/")) return `${API_URL}${path}`;
    return `${API_URL}/${path}`;
};
