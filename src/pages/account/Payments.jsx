import { useQuery } from "@tanstack/react-query";
import Button from "../../components/Button";
import DataTable from "../../components/DataTable";
import Notice from "../../components/Notice";
import QueryView from "../../components/QueryView";
import AccountLayout from "../../layouts/AccountLayout";
import { getPayments } from "../../services/payments";
import { money, onDate } from "../../utils/format";
import { bookingNumber } from "../../utils/trips";

const COLUMNS = [
  { label: "Trip", width: 34 },
  { label: "Booking", width: 16 },
  { label: "Paid on", width: 16 },
  { label: "Payment number", width: 20 },
  { label: "Amount", width: 14, num: true },
];

const PaymentTable = ({ payments }) => (
  <DataTable
    label="Your payments"
    columns={COLUMNS}
    rows={payments.map((payment) => ({
      key: payment._id,
      cells: [
        payment.ticketTitle,
        bookingNumber({ _id: payment.bookingId }),
        onDate(payment.createdAt),
        <span className="break-all">{payment.paymentIntentId}</span>,
        money(payment.amount),
      ],
    }))}
    foot={["Total", "", "", "", money(payments.reduce((sum, payment) => sum + (payment.amount || 0), 0))]}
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
