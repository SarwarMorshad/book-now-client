import { errorText } from "../services/api";
import Button from "./Button";
import Loading from "./Loading";
import Notice from "./Notice";

/** Shows loading and failure the same way everywhere, then hands the data to `children`. */
const QueryView = ({ query, loading, children }) => {
  if (query.isPending) return <Loading>{loading}</Loading>;
  if (query.isError) {
    return (
      <Notice title="This did not load" action={<Button onClick={() => query.refetch()}>Try again</Button>}>
        {errorText(query.error)}
      </Notice>
    );
  }
  return children(query.data);
};

export default QueryView;
