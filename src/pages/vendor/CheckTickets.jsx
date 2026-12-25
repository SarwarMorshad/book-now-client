import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { TbAlertCircle, TbCircleCheck, TbQrcode } from "react-icons/tb";
import { useSearchParams } from "react-router-dom";
import ActionButton from "../../components/ActionButton";
import Button from "../../components/Button";
import { Field } from "../../components/Form";
import Loading from "../../components/Loading";
import Riders from "../../components/Riders";
import DashboardHeading from "../../layouts/DashboardHeading";
import { errorText } from "../../services/api";
import { boardPassengers, checkTicket } from "../../services/bookings";
import { boardedOn, count, longDay } from "../../utils/format";
import { bookingNumber, routeOf } from "../../utils/trips";
import Scanner from "./Scanner";

/** A ticket's QR holds the address of this page. Anything else is sent as it is, and the server refuses it. */
const codeIn = (text) => {
  try {
    return new URL(text).searchParams.get("ticket") ?? text;
  } catch {
    return text;
  }
};

const VERDICT = {
  ready: ({ passengers }) => [
    "This ticket is good",
    `Check the names${passengers?.some(({ passport }) => passport) ? " and passports" : ""}, then let them board.`,
  ],
  used: ({ boardedAt, ticket }) => [
    "Already used",
    `Someone boarded with this ticket on ${boardedOn(boardedAt, ticket.fromZone)}.`,
  ],
  cancelled: () => ["Cancelled", "The money was given back. This ticket can't be used."],
  unpaid: () => ["Not paid", "There is no ticket for this booking."],
  early: () => ["Too early", "Tickets can be used from 12 hours before the trip leaves. Check the date."],
  over: () => ["Too late", "This trip left more than 12 hours ago. Check the date."],
};

const Verdict = ({ isGood, title, children }) => {
  const Icon = isGood ? TbCircleCheck : TbAlertCircle;
  return (
    <div
      role="status"
      className={`flex items-start gap-4 rounded-panel p-6 ${isGood ? "bg-olive text-cream" : "bg-bad text-cream"}`}
    >
      <Icon size={40} className="shrink-0" aria-hidden />
      <div className="flex min-w-0 flex-col gap-1">
        <h2 className="t-h2">{title}</h2>
        <p>{children}</p>
      </div>
    </div>
  );
};

const Result = ({ code, onNext }) => {
  const check = useQuery({
    queryKey: ["ticket-check", code],
    queryFn: () => checkTicket(code),
    // It must be true at this moment, not a minute ago.
    staleTime: 0,
    gcTime: 0,
    retry: false,
  });
  const next = (
    <Button variant="quiet" onClick={onNext}>
      Check another ticket
    </Button>
  );

  if (check.isPending) return <Loading>Checking the ticket</Loading>;
  if (check.isError) {
    return (
      <>
        <Verdict title="Do not let them board yet">{errorText(check.error)}</Verdict>
        <div>{next}</div>
      </>
    );
  }
  const { booking, state } = check.data;
  const [title, text] = VERDICT[state](booking);
  const trip = booking.ticket;
  return (
    <>
      <Verdict isGood={state === "ready"} title={title}>
        {text}
      </Verdict>
      <div className="flex flex-col gap-4 rounded-panel bg-panel p-6">
        <div>
          <h3 className="t-h3">{routeOf(trip)}</h3>
          <p>
            {longDay(trip.departureDate)}, {trip.departureTime}
            {trip.serviceNumber && `, ${trip.serviceNumber}`}
          </p>
        </div>
        <div className="text-xl">
          <Riders booking={booking} />
        </div>
        <p className="text-mute">
          {[
            booking.className,
            booking.boardingPoint && `boards at ${booking.boardingPoint.place}`,
            bookingNumber(booking),
          ]
            .filter(Boolean)
            .join(", ")}
        </p>
      </div>
      <div className="flex flex-wrap gap-3">
        {state === "ready" && (
          <ActionButton
            run={() => boardPassengers(booking._id)}
            done={`${count(booking.quantity, "passenger")} checked in`}
            refresh={["ticket-check", "vendor-bookings"]}
            after={onNext}
          >
            Let them board
          </ActionButton>
        )}
        {next}
      </div>
    </>
  );
};

/** For the person at the door: scan a ticket, see who it is for, let them board. */
const CheckTickets = () => {
  const [search, setSearch] = useSearchParams();
  const code = search.get("ticket") ?? "";
  const [isScanning, setIsScanning] = useState(false);
  const show = (text) => setSearch({ ticket: codeIn(text) }, { replace: true });

  const submit = (event) => {
    event.preventDefault();
    const typed = new FormData(event.currentTarget).get("number").trim();
    if (typed) show(typed);
  };

  return (
    <>
      <DashboardHeading title="Check tickets">
        Scan the QR code on a ticket before people board. Each ticket works once.
      </DashboardHeading>
      <div className="flex max-w-[640px] flex-col gap-6">
        {code ? (
          <Result key={code} code={code} onNext={() => setSearch({}, { replace: true })} />
        ) : (
          <>
            {isScanning ? (
              <>
                <Scanner onRead={show} />
                <div>
                  <Button variant="quiet" onClick={() => setIsScanning(false)}>
                    Turn the camera off
                  </Button>
                </div>
              </>
            ) : (
              <div>
                <Button onClick={() => setIsScanning(true)}>
                  <TbQrcode size={24} aria-hidden />
                  Scan with the camera
                </Button>
              </div>
            )}
            <form onSubmit={submit} className="flex flex-wrap items-end gap-3 border-t border-line pt-6">
              <Field
                name="number"
                label="Or type the booking number"
                placeholder="BN-1A2B3C4D"
                autoComplete="off"
                maxLength={20}
                className="flex-[1_1_240px]"
              />
              <Button type="submit" variant="quiet" className="min-h-[52px]">
                Check
              </Button>
            </form>
          </>
        )}
      </div>
    </>
  );
};

export default CheckTickets;
