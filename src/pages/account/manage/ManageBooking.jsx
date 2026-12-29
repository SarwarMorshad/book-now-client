import { Outlet } from "react-router-dom";
import Button from "../../../components/Button";
import Notice from "../../../components/Notice";
import QueryView from "../../../components/QueryView";
import Title from "../../../components/Title";
import { useBooking } from "../../../hooks/useBooking";
import { useChangeDraft } from "../../../hooks/useChange";

const Managing = ({ booking, other }) => <Outlet context={{ ...useChangeDraft(booking), other }} />;

/** Around the menu and the page of each option, so that what someone chose stays when they go to another one. */
const ManageBooking = () => {
  const { query, booking, other } = useBooking();
  return (
    <div className="page">
      <Title>Manage booking</Title>
      <QueryView query={query} loading="Loading your booking">
        {() =>
          booking?.refundNow ? (
            // Starts again with the new details when they changed somewhere else.
            <Managing key={booking.changes?.length ?? 0} booking={booking} other={other} />
          ) : (
            <Notice title="This booking can't be changed" action={<Button to="/my-bookings">Open my bookings</Button>}>
              Only a paid ticket can be changed, until the trip leaves.
            </Notice>
          )
        }
      </QueryView>
    </div>
  );
};

export default ManageBooking;
