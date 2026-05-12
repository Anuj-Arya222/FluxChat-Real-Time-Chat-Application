import { useNavigate } from 'react-router-dom';
import React, { useState } from 'react'
import axios from 'axios';
import { serverUrl } from '../main';
import { useDispatch } from 'react-redux';
import { setUserData } from '../redux/userSlice';

const Login = () => {

  const navigate = useNavigate()
  const dispatch = useDispatch()

  const [showPassword, setShowPassword] = useState(false)
  const [email, setemail] = useState("")
  const [password, setpassword] = useState("")
  const [loading, setloading] = useState(false)
  const [err, seterror] = useState("")

  const handlogin = async (e) => {
    e.preventDefault();

    if (!email || !password) {
      return alert("All fields are required");
    }

    try {
      setloading(true);

      const { data } = await axios.post(
        `${serverUrl}/api/auth/login`,
        { email, password },
        { withCredentials: true }
      );

      
      dispatch(setUserData(data));

      setemail("");
      setpassword("");

      navigate("/");   // redirect after login

    } catch (error) {
      console.log(error.response?.data || error.message);
      seterror(error.response?.data?.message || "Login failed");
    } finally {
      setloading(false);
    }
  };

  return (
    <div className="h-screen bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center">
      <div className="bg-white border border-gray-200 w-[400px] p-10 rounded-2xl shadow-xl">

        <h2 className="text-center font-extrabold text-xl tracking-wider mb-2">
          Login to <span className="text-blue-600">FLUX</span>
          <span className="text-gray-900">CHAT</span>
        </h2>

        <form className="flex flex-col gap-5" onSubmit={handlogin}>

          <input
            type="email"
            placeholder="Email"
            className="bg-gray-50 border border-gray-300 p-3 rounded-lg"
            onChange={(e) => setemail(e.target.value)}
            value={email}
          />

          <div className="relative">
            <input
              type={showPassword ? "text" : "password"}
              placeholder="Password"
              className="w-full bg-gray-50 border border-gray-300 p-3 rounded-lg"
              onChange={(e) => setpassword(e.target.value)}
              value={password}
            />

            <span
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-blue-600 cursor-pointer"
            >
              {showPassword ? "Hide" : "Show"}
            </span>
          </div>

          {err && (
            <p className="text-red-500 text-sm text-center">{err}</p>
          )}

          <button className="bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-lg">
            {loading ? "loading..." : "Login"}
          </button>
        </form>

        <p
          className="text-gray-500 text-sm text-center mt-6 cursor-pointer"
          onClick={() => navigate('/Signup')}
        >
          create a new account?{" "}
          <span className="text-blue-600 hover:underline">
            Signup
          </span>
        </p>

      </div>
    </div>
  )
}

export default Login;