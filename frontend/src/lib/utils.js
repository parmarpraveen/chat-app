export const capitialize = (str) => {
  if (!str) return "";
  return str.charAt(0).toUpperCase() + str.slice(1);
};

export const formatDate = (dateStr) => {
  const date = new Date(dateStr);
  const now = new Date();
  const diffInSeconds = Math.floor((now - date) / 1000);
  const diffInMinutes = Math.floor(diffInSeconds / 60);
  const diffInHours = Math.floor(diffInMinutes / 60);
  const diffInDays = Math.floor(diffInHours / 24);
  const diffInMonths = Math.floor(diffInDays / 30);
  const diffInYears = Math.floor(diffInMonths / 12);
  if (diffInYears > 0) return `${diffInYears} years ago`;
  if (diffInMonths > 0) return `${diffInMonths} months ago`;
  if (diffInDays > 0) return `${diffInDays} days ago`;
  if (diffInHours > 0) return `${diffInHours} hours ago`;
  if (diffInMinutes > 0) return `${diffInMinutes} minutes ago`;
  return "just now";
};