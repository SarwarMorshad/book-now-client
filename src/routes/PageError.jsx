import { useEffect } from "react";
import { useRouteError } from "react-router-dom";
import NotFound from "../pages/public/NotFound";

const PageError = () => {
  const error = useRouteError();
  useEffect(() => console.error(error), [error]);
  return <NotFound broken />;
};

export default PageError;
