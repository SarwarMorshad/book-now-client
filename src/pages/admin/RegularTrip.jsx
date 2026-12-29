import { Link, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import QueryView from "../../components/QueryView";
import RegularDays from "../../components/RegularDays";
import RegularFacts from "../../components/RegularFacts";
import DashboardHeading from "../../layouts/DashboardHeading";
import { getRegularTrip } from "../../services/regularTrips";
import { routeOf } from "../../utils/trips";

/** The days of any regular trip, so that an admin can cancel one when the vendor can't. */
const RegularTrip = () => {
  const { regularId } = useParams();
  const trip = useQuery({
    queryKey: ["regular-trips", "admin", regularId],
    queryFn: () => getRegularTrip(regularId, { isAdmin: true }),
  });
  return (
    <>
      <p className="mb-5">
        <Link to="/dashboard/admin/tickets" className="link">
          All tickets
        </Link>
      </p>
      <QueryView query={trip} loading="Loading the trip">
        {({ regular, days }) => (
          <>
            <DashboardHeading title={routeOf(regular)}>
              {`Sold by ${regular.vendorName}. You can cancel a day that people have booked.`}
            </DashboardHeading>
            <RegularFacts regular={regular} />
            <RegularDays regular={regular} days={days} isAdmin />
          </>
        )}
      </QueryView>
    </>
  );
};

export default RegularTrip;
