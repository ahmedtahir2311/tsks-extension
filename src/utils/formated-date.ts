import { parseISO, format, differenceInSeconds } from "date-fns";

export const formatDate = (date = new Date()) => {
  const formattedDate = format(date, "dd, MMM, yyyy 'at' hh:mm a 'GMT'XXX");

  return formattedDate;
};

export const formattedToSecond = (date) => {
  const parsedTimestamp = parseISO(date);

  const minutes = Math.floor(
    differenceInSeconds(new Date(), parsedTimestamp) / 60
  );
  const seconds = differenceInSeconds(new Date(), parsedTimestamp) % 60;

  return ` ${minutes}:${seconds}`;
};
