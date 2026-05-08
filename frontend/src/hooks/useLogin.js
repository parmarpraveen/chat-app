import { useMutation, useQueryClient } from "@tanstack/react-query";
import { login } from "../lib/api";
import toast from "react-hot-toast";

function useLogin() {
    const queryClient = useQueryClient();

  const {mutate: loginMutation, isLoading, error} = useMutation({
    mutationFn: login,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["authUser"] });
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || "An error occurred during login.");
    }
  });
  return { loginMutation, isLoading, error };
}

export default useLogin