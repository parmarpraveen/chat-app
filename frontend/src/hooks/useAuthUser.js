import { useQuery } from "@tanstack/react-query";
import axiosInstance from "../lib/axios";
function useAuthUser() {
  const {
    data: authData,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["authUser"],
    queryFn: async () => {
      try {
        const response = await axiosInstance.get("/auth/me");
        return response.data;
      } catch (error) {
        console.error("Error fetching auth user:", error);
        return null; // Return null if there's an error (e.g., not authenticated)
      }
    },
    retry: false,
  });
  return { authUser: authData?.user, isLoading, error };
}

export default useAuthUser;
