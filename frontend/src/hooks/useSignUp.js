import { useMutation, useQueryClient } from "@tanstack/react-query";
import { signup } from "../lib/api";
function useSignUp() {
    const queryClient = useQueryClient();
  const { mutate: signUpMutate, isPending,error } = useMutation({
    mutationFn:signup,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["authUser"] });
    }
  });
  return { signUpMutate, isPending,error };
}

export default useSignUp