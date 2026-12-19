import handleDeleteAccommodation from "@/helpers/accommodations/handleDeleteAccommodation";
import { Dispatch, FC, SetStateAction } from "react";
import { StyleSheet, Text, View } from "react-native";
import CloseButton from "../CloseButton";
import { Accommodation } from "@/models/Accommodation";
import { Trip, Trips } from "@/models/Trip";
import generateRandomColorFromCode from "@/helpers/shared/generateRandomColorFromCode";
import getCalendarDay from "@/helpers/shared/getCalendarDay";
import formatTime from "@/helpers/shared/formatTime";
import formatDate from "@/helpers/shared/formatDate";
import { MS_PER_DAY } from "@/constants/time";
import { MUTED_COLOR, TEXT_COLOR } from "@/constants/colors";
import Ionicons from "@expo/vector-icons/Ionicons";

const formatNights = (nights: number) => {
  if (!Number.isFinite(nights) || nights <= 0) return null;
  return nights === 1 ? "1 night" : `${nights} nights`;
};

interface AccommodationInfoProps {
  accommodation: Accommodation;
  setSelectedTimeZone: Dispatch<SetStateAction<string>>;
  setTrips: Dispatch<SetStateAction<Trips>>;
  timeZone: string;
  trip: Trip;
}

const AccommodationInfo: FC<AccommodationInfoProps> = ({
  accommodation,
  setSelectedTimeZone,
  setTrips,
  timeZone,
  trip,
}) => {
  const checkIn = new Date(accommodation.checkIn);
  const checkOut = new Date(accommodation.checkOut);

  // Nights are counted in the hotel's own time zone, so they don't change
  // when the user switches the time zone the trip is displayed in.
  const nights = formatNights(
    Math.round(
      (getCalendarDay(checkOut, accommodation.timeZone) -
        getCalendarDay(checkIn, accommodation.timeZone)) /
        MS_PER_DAY,
    ),
  );

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: generateRandomColorFromCode(
            accommodation.airportCode,
          ),
        },
      ]}
      accessible
      accessibilityLabel={`Stay in ${accommodation.airportCode}${
        nights ? `, ${nights}` : ""
      }. Check-in ${formatTime(checkIn, timeZone)} ${formatDate(
        checkIn,
        timeZone,
      )}, check-out ${formatTime(checkOut, timeZone)} ${formatDate(
        checkOut,
        timeZone,
      )}`}
    >
      <View style={styles.titleRow}>
        <Ionicons
          name="bed"
          size={14}
          color={MUTED_COLOR}
          accessibilityElementsHidden
          importantForAccessibility="no"
        />
        <Text style={styles.code}>{accommodation.airportCode}</Text>
      </View>

      <View style={styles.row}>
        <View style={styles.endpoint}>
          <Text style={styles.label}>Check-in</Text>
          <Text style={styles.time}>{formatTime(checkIn, timeZone)}</Text>
          <Text style={styles.date}>{formatDate(checkIn, timeZone)}</Text>
        </View>

        <View style={styles.stay}>
          <View style={styles.line} />
          {!!nights && <Text style={styles.nights}>{nights}</Text>}
        </View>

        <View style={[styles.endpoint, styles.endpointEnd]}>
          <Text style={styles.label}>Check-out</Text>
          <Text style={styles.time}>{formatTime(checkOut, timeZone)}</Text>
          <Text style={styles.date}>{formatDate(checkOut, timeZone)}</Text>
        </View>
      </View>

      <CloseButton
        accessibilityLabel={`Delete stay in ${accommodation.airportCode}`}
        handleCloseModal={() => {
          handleDeleteAccommodation({
            accommodationId: accommodation.id,
            setTrips,
          });
          setSelectedTimeZone(trip.accommodations?.[0]?.timeZone);
        }}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: "90%",
    maxWidth: 480,
    margin: 8,
    paddingTop: 14,
    paddingBottom: 16,
    paddingHorizontal: 20,
    borderRadius: 16,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: "rgba(0, 0, 0, 0.12)",
    overflow: "hidden",
    boxShadow: "0px 2px 8px rgba(0, 0, 0, 0.12)",
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 10,
    paddingRight: 32, // keeps clear of the close button
  },
  code: {
    fontFamily: "sans",
    fontWeight: "bold",
    fontSize: 13,
    letterSpacing: 2,
    color: MUTED_COLOR,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
  },
  endpoint: {
    alignItems: "flex-start",
    minWidth: 72,
  },
  endpointEnd: {
    alignItems: "flex-end",
  },
  label: {
    fontFamily: "sans",
    fontSize: 11,
    letterSpacing: 1,
    textTransform: "uppercase",
    color: MUTED_COLOR,
  },
  time: {
    fontFamily: "sans",
    fontWeight: "bold",
    fontSize: 22,
    color: TEXT_COLOR,
    fontVariant: ["tabular-nums"],
  },
  date: {
    fontFamily: "sans",
    fontSize: 12,
    color: MUTED_COLOR,
  },
  stay: {
    flex: 1,
    alignItems: "center",
    paddingHorizontal: 12,
  },
  line: {
    alignSelf: "stretch",
    height: 1,
    backgroundColor: "rgba(0, 0, 0, 0.25)",
  },
  nights: {
    fontFamily: "sans",
    fontSize: 12,
    color: MUTED_COLOR,
    marginTop: 4,
  },
});

export default AccommodationInfo;
