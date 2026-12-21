import { AppDispatch } from "../../app/store";
import { addToast } from "./toastsSlice";

export const showSuccess = (dispatch: AppDispatch, message: string) => {
  dispatch(addToast({ type: "success", message }));
};

export const showError = (dispatch: AppDispatch, message: string) => {
  dispatch(addToast({ type: "error", message }));
};

export const showInfo = (dispatch: AppDispatch, message: string) => {
  dispatch(addToast({ type: "info", message }));
};
