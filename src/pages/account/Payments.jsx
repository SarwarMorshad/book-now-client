import { useQuery } from "@tanstack/react-query";
import Button from "../../components/Button";
import DataTable, { TwoLines } from "../../components/DataTable";
import Notice from "../../components/Notice";
import QueryView from "../../components/QueryView";
import AccountLayout from "../../layouts/AccountLayout";
import { getPayments } from "../../services/payments";
import { money, onDate } from "../../utils/format";
import { bookingNumber } from "../../utils/trips";

const COLUMNS = [
  { label: "Trip", width: 28 },
  { label: "Booking", width: 16 },
  { label: "Paid on", width: 16 },
  { label: "Payment number", width: 18 },
  { label: "Paid", width: 10, num: true },
  { label: "Given back", width: 12, num: true },
];

const sumOf = (payments, amountOf) => payments.reduce((sum, payment) => sum + (amountOf(payment) || 0), 0);

const PaymentTable = ({ payments }) => (
  <DataTable
    label="Your payments"
    columns={COLUMNS}
    rows={payments.map((payment) => ({
      key: payment._id,
      cells: [
        payment.isChange ? (
          <TwoLines
            top={payment.ticketTitle}
            bottom={payment.isCancelled ? "Cancelled seats" : "Change to your booking"}
          />
        ) : (
          payment.ticketTitle
        ),
        bookingNumber({ _id: payment.bookingId }),
        onDate(payment.createdAt),
        <span className="break-all">{payment.paymentIntentId}</span>,
        payment.amount ? money(payment.amount) : "",
        payment.refund?.amount ? money(payment.refund.amount) : "",
      ],
    }))}
    foot={[
      "Total",
      "",
      "",
      "",
      money(sumOf(payments, (p) => p.amount)),
      money(sumOf(payments, (p) => p.refund?.amount)),
    ]}
  />
);

const Payments = () => {
  const payments = useQuery({ queryKey: ["payments"], queryFn: getPayments });
  return (
    <AccountLayout title="Payments">
      <QueryView query={payments} loading="Loading your payments">
        {(list) =>
          list.length ? (
            <PaymentTable payments={list} />
          ) : (
            <Notice title="No payments yet" action={<Button to="/my-bookings">Open my bookings</Button>}>
              After you pay for a booking, the payment appears here.
            </Notice>
          )
        }
      </QueryView>
    </AccountLayout>
  );
};

export default Payments;
