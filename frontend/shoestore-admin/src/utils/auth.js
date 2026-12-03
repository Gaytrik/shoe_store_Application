export const saveToken = (t) => localStorage.setItem("token", t);
export const clearToken = () => localStorage.removeItem("token");
export const isLoggedIn = () => !!localStorage.getItem("token");