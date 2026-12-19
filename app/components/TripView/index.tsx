import { Dispatch, FC, SetStateAction, useMemo, useState } from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  useColorScheme,
  View,
} from "react-native";
import FlightInfo from "../FlightInfo";
import { Trips, Trip } from "@/models/Trip";
import { Picker } from "@react-native-picker/picker";
import AccommodationInfo from "../AccommodationInfo";
import Ionicons from "@expo/vector-icons/Ionicons";
import handleHideTrip from "@/helpers/flights/handleHideTrip";
import {
  DIVIDER_COLOR_DARK,
  DIVIDER_COLOR_LIGHT,
  SCREEN_MUTED_COLOR_DARK,
  SCREEN_MUTED_COLOR_LIGHT,
  SCREEN_TEXT_COLOR_DARK,
  SCREEN_TEXT_COLOR_LIGHT,
} from "@/constants/colors";

const formatShortDate = (date: Date, timeZone?: string) =>
  date.toLocaleDateString([], { timeZone, month: "short", day: "numeric" });

const formatDateRange = (start: Date, end: Date, timeZone?: string) => {
  const from = formatShortDate(start, timeZone);
  const to = formatShortDate(end, timeZone);
  return from === to ? from : `${from} – ${to}`;
};

const pluralize = (count: number, singular: string, plural: string) =>
  `${count} ${count === 1 ? singular : plural}`;

interface TripViewProps {
  mode?: "flights" | "accommodations";
  setTrips: Dispatch<SetStateAction<Trips>>;
  trip: Trip;
}

const TripView: FC<TripViewProps> = ({ mode = "flights", setTrips, trip }) => {
  const isExpanded = !trip.isHidden;

  const scheme = useColorScheme();
  const isLight = scheme === "light";
  const textColor = isLight ? SCREEN_TEXT_COLOR_LIGHT : SCREEN_TEXT_COLOR_DARK;
  const mutedColor = isLight
    ? SCREEN_MUTED_COLOR_LIGHT
    : SCREEN_MUTED_COLOR_DARK;

  const [selectedTimezone, setSelectedTimeZone] = useState(
    mode === "flights"
      ? (trip?.flights?.[0]?.origin.timeZone ??
          trip?.accommodations?.[0]?.timeZone)
      : (trip?.accommodations?.[0]?.timeZone ??
          trip?.flights?.[0]?.origin.timeZone),
  );

  const options = useMemo(() => {
    if (!trip?.flights) return [];

    const allTimeZones = trip.flights.flatMap((flight) => [
      flight.origin.timeZone,
      flight.destination.timeZone,
    ]);

    return [...new Set(allTimeZones)].map((tz) => ({
      value: tz,
      label: tz,
    }));
  }, [trip.flights]);

  // e.g. "3 flights · Nov 20 – Nov 22"
  const summary = useMemo(() => {
    if (mode === "flights") {
      const flights = trip.flights ?? [];
      if (!flights.length) return "No flights yet";

      return `${pluralize(flights.length, "flight", "flights")} · ${formatDateRange(
        new Date(flights[0].origin.dateTime),
        new Date(flights[flights.length - 1].destination.dateTime),
        selectedTimezone,
      )}`;
    }

    const stays = trip.accommodations ?? [];
    if (!stays.length) return "No stays yet";

    const start = Math.min(...stays.map((s) => new Date(s.checkIn).getTime()));
    const end = Math.max(...stays.map((s) => new Date(s.checkOut).getTime()));

    return `${pluralize(stays.length, "stay", "stays")} · ${formatDateRange(
      new Date(start),
      new Date(end),
      selectedTimezone,
    )}`;
  }, [mode, trip.flights, trip.accommodations, selectedTimezone]);

  const handleExpansion = () => {
    handleHideTrip({
      setTrips,
      tripId: trip.uuid,
    });
  };

  return (
    <View key={trip.uuid} style={styles.container}>
      <Pressable
        onPress={handleExpansion}
        accessibilityRole="button"
        accessibilityState={{ expanded: isExpanded }}
        accessibilityLabel={`${trip.name}, ${summary}`}
        style={({ pressed }) => [
          styles.header,
          {
            borderBottomColor: isLight
              ? DIVIDER_COLOR_LIGHT
              : DIVIDER_COLOR_DARK,
          },
          pressed && styles.pressed,
        ]}
      >
        <View style={styles.headerText}>
          <Text style={[styles.title, { color: textColor }]} numberOfLines={1}>
            {trip.name}
          </Text>
          <Text style={[styles.summary, { color: mutedColor }]}>{summary}</Text>
        </View>
        <Ionicons
          name={isExpanded ? "caret-up" : "caret-down"}
          size={16}
          color={mutedColor}
        />
      </Pressable>

      {isExpanded && (
        <>
          {options.length > 1 && (
            <View style={styles.timeZoneRow}>
              <Ionicons
                name="time-outline"
                size={16}
                color={mutedColor}
                accessibilityElementsHidden
                importantForAccessibility="no"
              />
              <Text style={[styles.timeZoneLabel, { color: mutedColor }]}>
                Times in
              </Text>
              <Picker
                dropdownIconColor={mutedColor}
                style={[styles.picker, { color: textColor }]}
                selectedValue={selectedTimezone}
                onValueChange={(tz) => setSelectedTimeZone(tz)}
                accessibilityLabel="Time zone"
              >
                {options.map((option) => (
                  <Picker.Item
                    key={option.value}
                    label={option.label}
                    value={option.value}
                  />
                ))}
              </Picker>
            </View>
          )}

          {mode === "flights" && (
            <View style={styles.cardsContainer}>
              {trip.flights?.map((flight) => (
                <FlightInfo
                  key={flight.id}
                  flight={flight}
                  setSelectedTimeZone={setSelectedTimeZone}
                  setTrips={setTrips}
                  timeZone={selectedTimezone}
                  trip={trip}
                />
              ))}
            </View>
          )}
          {mode === "accommodations" && (
            <View style={styles.cardsContainer}>
              {trip.accommodations?.map((accommodation) => (
                <AccommodationInfo
                  key={accommodation.id}
                  accommodation={accommodation}
                  setSelectedTimeZone={setSelectedTimeZone}
                  setTrips={setTrips}
                  timeZone={selectedTimezone}
                  trip={trip}
                />
              ))}
            </View>
          )}
        </>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignSelf: "stretch",
    alignItems: "center",
    marginBottom: 16,
  },
  header: {
    width: "90%",
    maxWidth: 480,
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 4,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  pressed: {
    opacity: 0.6,
  },
  headerText: {
    flex: 1,
    marginRight: 12,
  },
  title: {
    fontFamily: "sans",
    fontWeight: "bold",
    fontSize: 20,
  },
  summary: {
    fontFamily: "sans",
    fontSize: 13,
    marginTop: 2,
  },
  timeZoneRow: {
    width: "90%",
    maxWidth: 480,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 4,
    marginTop: 4,
  },
  timeZoneLabel: {
    fontFamily: "sans",
    fontSize: 13,
  },
  picker: {
    flex: 1,
  },
  cardsContainer: {
    alignSelf: "stretch",
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    marginTop: 4,
  },
});

export default TripView;
