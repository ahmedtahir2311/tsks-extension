import { format } from "date-fns";

export const formatDate = (date = new Date()) => {
  const formattedDate = format(date, "dd, MMM, yyyy 'at' hh:mm a 'GMT'XXX");

  return formattedDate;
};
