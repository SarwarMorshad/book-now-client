import { useQuery } from "@tanstack/react-query";
import Button from "../../components/Button";
import DataTable, { Actions, TwoLines } from "../../components/DataTable";
import Notice from "../../components/Notice";
import QueryView from "../../components/QueryView";
import Status from "../../components/Status";
import DashboardHeading from "../../layouts/DashboardHeading";
import { getRegularTrips } from "../../services/regularTrips";
import { MODES } from "../../utils/modes";
import { capital, periodText, weekdaysText } from "../../utils/regularTrips";
import { priceOf } from "../../utils/seats";
import { routeOf } from "../../utils/trips";
import AddButton from "./AddButton";
import TripTabs from "./TripTabs";

const COLUMNS = [
  { label: "Trip", width: 22 },
  { label: "Runs", width: 24 },
  { label: "Status", width: 18 },
  { label: "Seats sold", width: 11, num: true },
  { label: "Price", width: 11, num: true },
  { label: "", width: 14, num: true },
];
const STATUS = {
  pending: ["waiting", "Being checked"],
  approved: ["done", "On sale"],
  rejected: ["off", "Rejected"],
  stopped: ["off", "Stopped"],
};

const RegularStatus = ({ regular }) => {
  const [look, label] = STATUS[regular.verificationStatus];
  return (
    <>
      <Status look={look}>{label}</Status>
      {regular.change && <span className="t-small block text-mute">Your change is being checked</span>}
    </>
  );
};

const rowFor = (regular) => ({
  key: regular._id,
  cells: [
    <TwoLines top={routeOf(regular)} bottom={`${MODES[regular.transportType].label} ${regular.serviceNumber}`} />,
    <TwoLines
      top={`${capital(weekdaysText(regular.days))}, ${regular.departureTime}`}
      bottom={regular.verificationStatus === "stopped" ? "Only the days people have booked" : periodText(regular)}
    />,
    <RegularStatus regular={regular} />,
    regular.sold,
    priceOf(regular),
    <Actions>
      <Button to={`/dashboard/vendor/tickets/regular/${regular._id}`} variant="quiet" small>
        Open days
      </Button>
    </Actions>,
  ],
});

const RegularTrips = () => {
  const trips = useQuery({ queryKey: ["regular-trips"], queryFn: getRegularTrips });
  return (
    <>
      <DashboardHeading title="My tickets" action={<AddButton />}>
        A regular trip runs on the same days every week. You add it once, and an admin checks it once.
      </DashboardHeading>
      <TripTabs />
      <QueryView query={trips} loading="Loading your regular trips">
        {(list) =>
          list.length ? (
            <DataTable label="Your regular trips" columns={COLUMNS} rows={list.map(rowFor)} />
          ) : (
            <Notice title="No regular trips yet">
              Do you run the same trip every week? Add a ticket and choose &quot;Every week&quot;.
            </Notice>
          )
        }
      </QueryView>
    </>
  );
};

export default RegularTrips;
