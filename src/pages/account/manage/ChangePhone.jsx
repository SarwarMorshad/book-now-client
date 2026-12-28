import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import BookingBox from "../../../components/BookingBox";
import Button from "../../../components/Button";
import { Field, FormError } from "../../../components/Form";
import { useChange } from "../../../hooks/useChange";
import { errorText } from "../../../services/api";
import { changePhone } from "../../../services/bookings";
import Option from "./Option";

const ChangePhone = () => {
  const { booking } = useChange();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [phone, setPhone] = useState(booking.phone ?? "");
  const save = useMutation({
    mutationFn: () => changePhone(booking._id, phone.trim()),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["my-bookings"] });
      toast.success("Phone number changed");
      navigate(`/my-bookings/${booking._id}/manage`);
    },
  });
  const submit = (event) => {
    event.preventDefault();
    save.mutate();
  };
  return (
    <Option title="Change phone number" intro="This is free." isFree side={<BookingBox booking={booking} />}>
      <form onSubmit={submit} className="flex flex-col gap-4">
        <div className="flex w-full flex-wrap items-end gap-3">
          <Field
            label="Phone number"
            type="tel"
            autoComplete="tel"
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
            pattern="\s*\+?[0-9][0-9 \-]{6,18}\s*"
            title="A phone number, for example +49 151 23456789"
            className="flex-[0_1_320px]"
            required
          />
          <Button type="submit" className="min-h-[52px]" disabled={save.isPending || phone.trim() === booking.phone}>
            Save number
          </Button>
        </div>
        <FormError>{save.isError && errorText(save.error)}</FormError>
      </form>
    </Option>
  );
};

export default ChangePhone;
