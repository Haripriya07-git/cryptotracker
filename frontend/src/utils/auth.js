export const getAuthHeader = (token) => ({
  Authorization: `Bearer ${token}`,
});
