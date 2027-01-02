import { useRef, useState } from "react";
import type { FormEvent } from "react";
import Logo from "../assets/Logo.svg";
import GoogleAl from "../assets/GoogleAuth.png";
import GithubAl from "../assets/GithubAuth.png";
import api from "../api/axios.tsx";
import useAuth from "../hooks/Useauth.tsx";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import type { AuthResponse } from "../types";
import { getApiErrorMessage } from "../lib/utils";

const inputClass =
  "w-[18rem] md:w-[28rem] lg:w-[26rem] h-auto border-[#4345A6] border-2 text-[16px] text-[#ffffff] font-bold px-3 py-2 rounded-xl outline-0 placeholder:text-[16px] md:placeholder:text-xl placeholder:text-[#4345A6]";
const buttonClass =
  "w-[18rem] md:w-[28rem] lg:w-[26rem] h-auto mt-3 bg-[#4345A6] text-[18px] md:text-xl text-[#ffffff] font-bold py-2 rounded-xl cursor-pointer transition-colors hover:bg-[#4f52c4] disabled:cursor-not-allowed disabled:opacity-60";

const Login = () => {
  const usernameRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);

  const [error, setError] = useState<string | null>(null);
  const [toregister, setToregister] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const { fetchUser } = useAuth();
  const navigate = useNavigate();

  const HandleLogin = async (e: FormEvent<HTMLFormElement>): Promise<void> => {
    e.preventDefault();
    if (submitting) return;
    setError(null);

    const username = usernameRef.current?.value.trim().toLowerCase() ?? "";
    const password = passwordRef.current?.value ?? "";

    if (!username || !password) {
      const message = "Please enter your username and password";
      setError(message);
      toast.error(message);
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.post<AuthResponse>(
        "/auth/login",
        { username, password },
        { withCredentials: true },
      );
      if (!res.data.success) {
        const message = res.data.message || "Login failed";
        setError(message);
        toast.error(message);
        return;
      }
      await fetchUser();
      toast.success(res.data.message || "Logged in successfully");
      navigate("/", { replace: true });
    } catch (err) {
      const message = getApiErrorMessage(err, "Login failed");
      setError(message);
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleRegister = async (
    e: FormEvent<HTMLFormElement>,
  ): Promise<void> => {
    e.preventDefault();
    if (submitting) return;
    setError(null);

    const username = usernameRef.current?.value.trim().toLowerCase() ?? "";
    const password = passwordRef.current?.value ?? "";
    const name = nameRef.current?.value.trim() ?? "";
    const email = emailRef.current?.value.trim().toLowerCase() ?? "";

    if (username.length < 4) {
      toast.error("Username should contain at least 4 characters");
      return;
    }
    if (name.length < 2) {
      toast.error("Name should contain at least 2 characters");
      return;
    }
    if (!email) {
      toast.error("Email is required");
      return;
    }
    if (password.length < 6) {
      toast.error("Password should contain at least 6 characters");
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.post<AuthResponse>("/auth/register", {
        username,
        password,
        name,
        email,
      });

      if (!res.data.success) {
        const message = res.data.message || "Registration failed";
        setError(message);
        toast.error(message);
        return;
      }
      await fetchUser();
      toast.success(res.data.message || "Account created successfully");
      navigate("/", { replace: true });
    } catch (err) {
      const message = getApiErrorMessage(err, "Registration failed");
      setError(message);
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  };

  const toggleMode = () => {
    setError(null);
    setToregister((prev) => !prev);
  };

  return (
    <div className="min-h-screen w-full bg-[#01001F]">
      <div className="flex min-h-screen w-full justify-center px-4 py-10">
        <div className="flex items-center gap-10 lg:gap-40">
          <div className="hidden lg:flex">
            <img
              className="w-[22rem] h-[22rem]"
              src={Logo}
              alt="project vault logo"
            />
          </div>
          <div className="flex flex-col gap-10 md:gap-16 mt-0">
            <div className="flex gap-4 items-center justify-center">
              <img
                className="w-10 h-auto rounded-xl lg:hidden"
                src={Logo}
                alt="Project Vault"
              />
              <h1 className="text-white text-4xl md:text-5xl text-center kavoon">
                Project Vault
              </h1>
            </div>
            <div className="flex flex-col Roboto items-center justify-center">
              {error && (
                <p
                  role="alert"
                  className="mb-5 w-[18rem] md:w-[28rem] lg:w-[26rem] rounded-xl border border-red-900/60 bg-red-950/30 px-4 py-2.5 text-center text-sm text-red-300"
                >
                  {error}
                </p>
              )}

              {toregister ? (
                <form
                  key="register"
                  method="post"
                  onSubmit={handleRegister}
                  noValidate
                  className="flex flex-col gap-5"
                >
                  <input
                    ref={usernameRef}
                    className={inputClass}
                    type="text"
                    placeholder="Username"
                    name="username"
                    id="register-username"
                    autoComplete="username"
                    required
                    minLength={4}
                  />
                  <input
                    ref={nameRef}
                    className={inputClass}
                    type="text"
                    placeholder="Full Name"
                    name="name"
                    id="register-name"
                    autoComplete="name"
                    required
                    minLength={2}
                  />
                  <input
                    ref={emailRef}
                    className={inputClass}
                    type="email"
                    placeholder="Email Address"
                    name="email"
                    id="register-email"
                    autoComplete="email"
                    required
                  />
                  <div className="flex flex-col gap-2.5">
                    <input
                      ref={passwordRef}
                      className={inputClass}
                      type="password"
                      placeholder="Password"
                      name="password"
                      id="register-password"
                      autoComplete="new-password"
                      required
                      minLength={6}
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={submitting}
                    className={buttonClass}
                  >
                    {submitting ? "Creating account..." : "Sign up"}
                  </button>
                </form>
              ) : (
                <form
                  key="login"
                  method="post"
                  onSubmit={HandleLogin}
                  noValidate
                  className="flex flex-col gap-5"
                >
                  <input
                    ref={usernameRef}
                    className={inputClass}
                    type="text"
                    placeholder="Username"
                    name="username"
                    id="login-username"
                    autoComplete="username"
                    required
                  />
                  <div className="flex flex-col gap-2.5">
                    <input
                      ref={passwordRef}
                      className={inputClass}
                      type="password"
                      placeholder="Password"
                      name="password"
                      id="login-password"
                      autoComplete="current-password"
                      required
                    />
                    <button
                      type="button"
                      onClick={() =>
                        toast.info("Password reset is not available yet")
                      }
                      className="text-[9.5px] md:text-[12px] text-white text-right mr-1.5 font-semibold m-0 p-0 cursor-pointer"
                    >
                      Forgot Password?
                    </button>
                  </div>
                  <button
                    type="submit"
                    disabled={submitting}
                    className={buttonClass}
                  >
                    {submitting ? "Logging in..." : "Login"}
                  </button>
                </form>
              )}

              {/* <div className="flex gap-2.5 items-center justify-center mt-8 mb-2">
                <button
                  type="button"
                  className="cursor-pointer"
                  onClick={() => toast.info("Google sign-in is coming soon")}
                  aria-label="Continue with Google"
                >
                  <img
                    className="w-10 md:w-12 h-auto"
                    src={GoogleAl}
                    alt="Google Logo"
                  />
                </button>
                <button
                  type="button"
                  className="cursor-pointer"
                  onClick={() => toast.info("GitHub sign-in is coming soon")}
                  aria-label="Continue with GitHub"
                >
                  <img
                    className="w-10 md:w-12 h-auto"
                    src={GithubAl}
                    alt="Github Logo"
                  />
                </button>
              </div> */}

              {toregister ? (
                <h3 className="text-[16px] text-white text-center mt-4">
                  Already have an account?{" "}
                  <span className="text-[#4345A6] text-[14px] cursor-pointer font-extrabold underline underline-offset-2 decoration-[#4345A6]">
                    <button
                      type="button"
                      onClick={toggleMode}
                      className="cursor-pointer"
                    >
                      Sign In
                    </button>
                  </span>
                </h3>
              ) : (
                <h3 className="text-[16px] text-white text-center mt-4">
                  Don't have an account?{" "}
                  <span className="text-[#4345A6] text-[14px] cursor-pointer font-extrabold underline underline-offset-2 decoration-[#4345A6]">
                    <button
                      type="button"
                      onClick={toggleMode}
                      className="cursor-pointer"
                    >
                      Sign Up
                    </button>
                  </span>
                </h3>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
