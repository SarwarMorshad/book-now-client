import { useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import QueryView from "../../components/QueryView";
import DashboardHeading from "../../layouts/DashboardHeading";
import { getRegularTrip } from "../../services/regularTrips";
import { weekdaysText } from "../../utils/regularTrips";
import { routeOf } from "../../utils/trips";
import TicketForm from "./TicketForm";

const NOTES = [
  ["A new price starts at once", "It counts for every coming day. People who have booked keep what they paid."],
  [
    "An admin checks a new route, day, time or boarding place",
    "Until then the trip stays on sale as it is. Days people have booked keep the old times.",
  ],
];

const EditRegularTrip = () => {
  const { regularId } = useParams();
  const trip = useQuery({ queryKey: ["regular-trips", regularId], queryFn: () => getRegularTrip(regularId) });
  const regular = trip.data?.regular;
  return (
    <>
      <DashboardHeading title="Change a regular trip">
        {regular && `${routeOf(regular)}, ${weekdaysText(regular.days)} at ${regular.departureTime}.`}
      </DashboardHeading>
      <QueryView query={trip} loading="Loading the trip">
        {() => (
          <>
            {regular.verificationStatus === "approved" && (
              <div className="mb-6 flex max-w-[760px] flex-col gap-3 rounded-control bg-panel p-3.5">
                {NOTES.map(([title, text]) => (
                  <div key={title}>
                    <p className="font-semibold">{title}</p>
                    <p>{text}</p>
                  </div>
                ))}
              </div>
            )}
            <TicketForm regular={regular} />
          </>
        )}
      </QueryView>
    </>
  );
};

export default EditRegularTrip;
