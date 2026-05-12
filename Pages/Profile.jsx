import React, { useState, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import axios from "axios";
import { serverUrl } from "../main";
import { IoMdArrowBack } from "react-icons/io";
import { useNavigate } from "react-router-dom";
import { setUserData } from "../redux/userSlice";
import { FiCamera, FiUser, FiMail, FiAtSign } from "react-icons/fi";

const Profile = () => {
  const { userData } = useSelector((state) => state.user);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (userData) {
      setName(userData.name || "");
      setUsername(userData.username || "");
      setEmail(userData.email || "");

      setPreview(
        userData.image ||
          `https://ui-avatars.com/api/?name=${encodeURIComponent(
            userData.name || userData.username
          )}&background=2563eb&color=fff&size=256`
      );
    }
  }, [userData]);

  const handleImageChange = (e) => {
    const file = e.target.files[0];

    if (file) {
      setImage(file);
      setPreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);

      const formData = new FormData();
      formData.append("name", name);
      formData.append("username", username);
      formData.append("email", email);

      if (image) {
        formData.append("image", image);
      }

      const result = await axios.put(
        `${serverUrl}/api/user/profile`,
        formData,
        {
          withCredentials: true,
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );

      dispatch(setUserData(result.data));
      navigate("/");
    } catch (error) {
      console.log(error);
      alert("Profile update failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-blue-950 text-white flex justify-center items-center px-4">
      {/* Back Button */}
      <button
        onClick={() => navigate("/")}
        className="absolute top-6 left-6 bg-slate-800 hover:bg-slate-700 p-3 rounded-full transition"
      >
        <IoMdArrowBack className="w-6 h-6" />
      </button>

      {/* Profile Card */}
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md bg-white/10 backdrop-blur-xl border border-white/10 rounded-3xl p-8 shadow-2xl"
      >
        <h1 className="text-3xl font-bold text-center mb-8">
          Edit Profile
        </h1>

        {/* Avatar */}
        <div className="flex justify-center mb-8 relative">
          <div className="relative">
            <img
              src={preview}
              alt="Profile"
              className="w-32 h-32 rounded-full object-cover border-4 border-blue-500 shadow-lg"
            />

            <label className="absolute bottom-1 right-1 bg-blue-600 hover:bg-blue-700 p-3 rounded-full cursor-pointer transition shadow-lg">
              <FiCamera className="w-5 h-5" />
              <input
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                className="hidden"
              />
            </label>
          </div>
        </div>

        {/* Name */}
        <div className="mb-5">
          <label className="text-sm text-slate-300 mb-2 block">
            Full Name
          </label>
          <div className="flex items-center bg-slate-800 rounded-xl px-4">
            <FiUser className="text-slate-400" />
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-transparent p-4 outline-none"
              placeholder="Enter full name"
            />
          </div>
        </div>

        {/* Username */}
        <div className="mb-5">
          <label className="text-sm text-slate-300 mb-2 block">
            Username
          </label>
          <div className="flex items-center bg-slate-800 rounded-xl px-4">
            <FiAtSign className="text-slate-400" />
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full bg-transparent p-4 outline-none"
              placeholder="Enter username"
            />
          </div>
        </div>

        {/* Email */}
        <div className="mb-8">
          <label className="text-sm text-slate-300 mb-2 block">
            Email
          </label>
          <div className="flex items-center bg-slate-800 rounded-xl px-4">
            <FiMail className="text-slate-400" />
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-transparent p-4 outline-none"
              placeholder="Enter email"
            />
          </div>
        </div>

        {/* Button */}
        <button
          type="submit"
          disabled={loading}
          className="w-full bg-blue-600 hover:bg-blue-700 p-4 rounded-xl font-semibold text-lg transition disabled:opacity-50"
        >
          {loading ? "Updating..." : "Save Profile"}
        </button>
      </form>
    </div>
  );
};

export default Profile;