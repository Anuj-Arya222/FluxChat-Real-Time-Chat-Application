import axios from 'axios';
import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom';
import { serverUrl } from '../main';
import { useDispatch } from 'react-redux';
import { setUserData } from '../redux/userSlice';

const Signup = () => {

  const navigate = useNavigate()
  const [showPassword, setShowPassword] = useState(false)
  const [username,setusername]=useState("")
  const [email,setemail]=useState("")
  const [password,setpassword]=useState("")
  const [loading,setloading]=useState(false)
  let dispatch=useDispatch()


  const handlesignup = async (e) => {
  e.preventDefault();

  if (!username || !email || !password) {
    return alert("All fields are required");
  }

  try {
    setloading(true);

    const { data } = await axios.post(
      `${serverUrl}/api/auth/signup`,
      { name: username, username, email, password },
      { withCredentials: true }
    );

    dispatch(setUserData(data));

    setusername("");
    setemail("");
    setpassword("");

    navigate("/login");

  } catch (error) {
    console.log(error.response?.data || error.message);
  } finally {
    setloading(false);
  }
};

  return (
    <div className="h-screen bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center">

      {/* Card */}
      <div className="bg-white border border-gray-200 w-[400px] p-10 rounded-2xl shadow-xl">

        {/* App Name */}
        <h2 className="text-center font-extrabold text-xl tracking-wider mb-2">
          Welcome to{" "}
          <span className="text-blue-600">FLUX</span>
          <span className="text-gray-900">CHAT</span>
        </h2>

        {/* Title */}
        <h1 className="text-3xl font-bold text-center mb-8 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
          Create Account
        </h1>

        {/* Form */}
        <form className="flex flex-col gap-5" onSubmit={handlesignup}>

          <input
            type="text"
            placeholder="Username"
            className="bg-gray-50 border border-gray-300 p-3 rounded-lg text-gray-900 shadow-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition"
            onChange={(e)=>setusername(e.target.value)}
            value={username}
          />

          <input
            type="email"
            placeholder="Email"
            className="bg-gray-50 border border-gray-300 p-3 rounded-lg text-gray-900 shadow-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition"
            onChange={(e)=>setemail(e.target.value)}
            value={email}
          />

          {/* Password Field */}
          <div className="relative">
            <input
              type={showPassword ? "text" : "password"}
              placeholder="Password"
              className="w-full bg-gray-50 border border-gray-300 p-3 rounded-lg text-gray-900 shadow-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition"
              onChange={(e)=>setpassword(e.target.value)}
              value={password}
            />

            <span
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-blue-600 cursor-pointer font-medium"
            >
              {showPassword ? "Hide" : "Show"}
            </span>
          </div>

          {/* Button */}
          <button className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-lg shadow-md hover:shadow-lg transition active:scale-95">
            {loading?"loading...":"Sign Up"}
          </button>

        </form>

        {/* Footer */}
        <p
          className="text-gray-500 text-sm text-center mt-6 cursor-pointer"
          onClick={() => navigate('/login')}
        >
          Already have an account?{" "}
          <span className="text-blue-600 hover:underline font-medium">
            Login
          </span>
        </p>

      </div>
    </div>
  );
};

export default Signup;