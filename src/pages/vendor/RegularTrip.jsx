import { Link, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import ActionButton from "../../components/ActionButton";
import Button from "../../components/Button";
import CancelDetails from "../../components/CancelDetails";
import Notice from "../../components/Notice";
import QueryView from "../../components/QueryView";
import RegularDays from "../../components/RegularDays";
import RegularFacts from "../../components/RegularFacts";
import DashboardHeading from "../../layouts/DashboardHeading";
import { getRegularTrip, stopRegularTrip } from "../../services/regularTrips";
import { longDay } from "../../utils/format";
import { MODES } from "../../utils/modes";
import { runsText, waitingChanges } from "../../utils/regularTrips";
import { routeOf } from "../../utils/trips";

const LIST = "/dashboard/vendor/tickets/regular";

/** What happens to the days people have booked when the trip stops. */
const bookedNotes = (days) => {
  const booked = days.filter(({ isBooked, verificationStatus }) => isBooked && verificationStatus !== "cancelled");
  if (!booked.length) return ["Nobody has booked a coming day."];
  const last = longDay(booked.at(-1).departureDate);
  return [
    booked.length === 1
      ? `${last} has booked seats. It still runs.`
      : `${booked.length} days have booked seats. They still run, the last one on ${last}.`,
    "To cancel a booked day, use Cancel day in the list.",
  ];
};

const StopButton = ({ regular, days }) => (
  <ActionButton
    variant="bad"
    run={() => stopRegularTrip(regular._id)}
    done={({ data }) => data.message}
    refresh={["regular-trips", "tickets", "ticket"]}
    confirm={{
      title: "Stop this regular trip?",
      body: (
        <CancelDetails
          trip={regular}
          when={runsText(regular)}
          notes={[
            "Days nobody has booked go off sale now, and no new days are added.",
            ...bookedNotes(days),
            "You can't start it again, but you can add a new one.",
          ]}
        />
      ),
      yes: "Stop trip",
      no: "Keep it",
    }}
  >
    Stop trip
  </ActionButton>
);

const INTRO = {
  pending: "An admin checks it before its days go on sale.",
  approved: "Travellers can book up to 8 weeks ahead. New days go on sale by themselves.",
  rejected: "An admin did not approve this trip, so it is not on sale.",
  stopped: "You stopped this trip. Only the days people have booked still run.",
};

const WaitingChange = ({ regular }) => {
  const lines = waitingChanges(regular);
  if (!lines.length) return null;
  return (
    <section aria-label="Your change" className="mb-7 max-w-[760px] rounded-control bg-panel p-3.5">
      <h2 className="font-semibold">An admin is checking your change</h2>
      <ul className="mt-1">
        {lines.map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ul>
      <p className="mt-1 text-mute">Until then the trip stays on sale as it is.</p>
    </section>
  );
};

const Details = ({ regular, days }) => {
  const { verificationStatus: status, serviceNumber } = regular;
  const isRunning = status === "pending" || status === "approved";
  return (
    <>
      <DashboardHeading
        title={routeOf(regular)}
        action={
          isRunning && (
            <div className="flex flex-wrap gap-3">
              <Button to={`${LIST}/${regular._id}/edit`} variant="quiet">
                Change trip
              </Button>
              <StopButton regular={regular} days={days} />
            </div>
          )
        }
      >
        {[MODES[regular.transportType].label, serviceNumber].filter(Boolean).join(" ")}. {INTRO[status]}
      </DashboardHeading>
      <RegularFacts regular={regular} />
      <WaitingChange regular={regular} />
      <RegularDays regular={regular} days={days} />
      {!days.length && status === "approved" && (
        <Notice title="No days in the next 8 weeks">
          Days go on sale 8 weeks before they leave. To run it longer, change the last day.
        </Notice>
      )}
    </>
  );
};

const RegularTrip = () => {
  const { regularId } = useParams();
  const trip = useQuery({ queryKey: ["regular-trips", regularId], queryFn: () => getRegularTrip(regularId) });
  return (
    <>
      <p className="mb-5">
        <Link to={LIST} className="link">
          All regular trips
        </Link>
      </p>
      <QueryView query={trip} loading="Loading the trip">
        {(data) => <Details {...data} />}
      </QueryView>
    </>
  );
};

export default RegularTrip;
