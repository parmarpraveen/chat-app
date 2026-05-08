import { useState } from "react";
import { Link } from "react-router";
import { ShipWheelIcon } from "lucide-react";
import useLogin from "../hooks/useLogin.js";
import useThemeStore from "../hooks/useThemeStore.js";
const LoginPage = () => {
  const { theme } = useThemeStore();
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const { loginMutation, isLoading, error } = useLogin();
  const handleSubmit = (e) => {
    e.preventDefault();
    // Perform login logic here
    console.log("Logging in with:", formData);
    loginMutation(formData);
  };


  return (
    <div
          className="h-screen flex items-center justify-center p-4 sm:p-6 md:p-8"
          data-theme={theme}
        >
          <div className="border border-primary/25 flex flex-col lg:flex-row w-full max-w-5xl mx-auto bg-base-100 rounded-xl shadow-xl overflow-hidden">
            {/* Left side - form */}
            <div className="w-full lg:w-1/2 sm:p-8 flex flex-col">
              {/* {logo} */}
              <div className="mb-4 flex items-center justify-start gap-2">
                <ShipWheelIcon className="size-9 text-primary" />
                <span className="text-3xl font-bold font-mono bg-clip-text bg-linear-to-r from-primary to-secondary tracking-wider">Streamify</span>
              </div>
              {/* {error message} */}
              {error && <div className="alert alert-error mb-4">
                <span>{error.response?.data?.message || "An error occurred during login."}</span>
              </div>}
              {/* {form} */}
              <div className="w-full">
                <form onSubmit={handleSubmit}>
                  <div className="mb-4">
                    <h2 className="text-xl font-semibold">Log In to Your Account</h2>
                    <p className="text-sm opacity-70">Welcome back! Please enter your details.</p>
                  </div>
                  {/* {email} */}
                  <div className="mb-4">
                    <label className="block text-sm font-medium text-primary">
                      Email
                    </label>
                    <input
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({...formData, email: e.target.value})}
                      className="input input-bordered w-full max-w-xs"
                      placeholder="you@example.com"
                    />
                  </div>
                  {/* {password} */}
                  <div className="mb-4">
                    <label className="block text-sm font-medium text-primary">
                      Password
                    </label>
                    <input
                      type="password"
                      value={formData.password}
                      onChange={(e) => setFormData({...formData, password: e.target.value})}
                      className="input input-bordered w-full max-w-xs"
                      placeholder="••••••••"
                    />
                  </div>
                  <button
                    type="submit"
                    className="btn btn-primary w-full"
                  >
                    {isLoading ? <span className="loading loading-spinner">Loading...</span> : "Log In"}
                  </button>
                </form>
              </div>
              <div className="mt-4">
                <p className="text-center text-sm opacity-70">
                  Do not have an account?{" "}
                  <Link to="/signup" className="text-primary font-semibold">
                    Sign Up
                  </Link>
                </p>
              </div>
            </div>
            {/* Right side - image */}
            <div className="hidden lg:flex w-full lg:w-1/2 bg-primary/10 items-center justify-center">
              <div className="max-w-md p-8">
                {/* Illustration */}
                <div className="relative aspect-square max-w-sm mx-auto">
                  <img src="/src/assets/i.png" alt="Language connection illustration" className="w-full h-full" />
                </div>

                <div className="text-center space-y-3 mt-6">
                  <h2 className="text-xl font-semibold">Connect with language partners worldwide</h2>
                  <p className="opacity-70">
                    Practice conversations, make friends, and improve your language skills together
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
  )
}

export default LoginPage