import axios from "axios";
import { useEffect } from "react";
import { serverUrl } from "../main";
import { useDispatch } from "react-redux";
import { setUserData } from "../redux/userSlice";

const useGetCurrentUser = () => {

  const dispatch = useDispatch();   // ✅ call hook correctly

  useEffect(() => {

    const fetchUser = async () => {
      try {
        const result = await axios.get(
          `${serverUrl}/api/user/current`,
          { withCredentials: true }
        );

        dispatch(setUserData(result.data));

      } catch {
        dispatch(setUserData(null));   // user not logged in
      }

    };

    fetchUser();

  }, [dispatch]); // ✅ run once

};

export default useGetCurrentUser;