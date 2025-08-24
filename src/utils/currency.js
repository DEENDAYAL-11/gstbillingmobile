export const currency = (n) => {
  const amt = Number(n || 0);
  return `₹ ${amt.toFixed(2)}`;
};