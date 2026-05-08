import axiosInstance from "./axios";

export const signup = async (signUpdata) => {
  // Call your API to sign up the user
  const response = await axiosInstance.post("/auth/signup", signUpdata);
  return response.data;
};

export const login = async (loginData) => {
  // Call your API to log in the user
  const response = await axiosInstance.post("/auth/login", loginData);
  return response.data;
}
export const logout = async () => {
  // Call your API to log out the user
  const response = await axiosInstance.post("/auth/logout");
  return response.data;
}

export const completeOnboarding = async (onboardData) => {
  const response = await axiosInstance.post("/auth/onboard", onboardData);
  return response.data;
};

export const getUserFriends = async () => {
  const response = await axiosInstance.get("/user/friends");
  return response.data;
}

export const getRecommendedUsers = async () => {
  const response = await axiosInstance.get("/user/recommendations");
  return response.data;
}

export const getOutgoingFriendReqs = async () => {
  const response = await axiosInstance.get("/user/outgoing-friend-requests");
  return response.data;
}
export const sendFriendRequest = async (userId) => {
  const response = await axiosInstance.post(`/user/send-friend-request/${userId}`);
  return response.data;
}

export const getFriendRequests = async () => {
  const response = await axiosInstance.get("/user/friend-requests");
  return response.data;
}

export const acceptFriendRequest = async (requestId) => {
  const response = await axiosInstance.put(`/user/friend-request/${requestId}/accept`);
  return response.data;
}

export const getChatMessages = async (targetUserId) => {
  const response = await axiosInstance.get(`/chat/${targetUserId}`);
  return response.data;
}

export const getChatUser = async () => {
  const response = await axiosInstance.get("/chat/users");
  return response.data;
}

export const sendMessage = async (targetUserId, message,image="") => {
  const response = await axiosInstance.post(`/chat/${targetUserId}`, { message ,image});
  return response.data;
}