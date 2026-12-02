import * as api from "../api";
import { setCurrentUser } from "./currentUser";
import { fetchAllUsers } from "./users";

export const signup = (authData, navigate) => async (dispatch) => {
  const { data } = await api.signUp(authData);
  dispatch({ type: "AUTH", data });
  dispatch(setCurrentUser(data));
  dispatch(fetchAllUsers());
  navigate("/");
};

export const login = (authData, navigate) => async (dispatch) => {
  const { data } = await api.logIn(authData);
  dispatch({ type: "AUTH", data });
  dispatch(setCurrentUser(data));
  navigate("/");
};
