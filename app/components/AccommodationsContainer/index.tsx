import { Dispatch, FC, SetStateAction } from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  useColorScheme,
  View,
} from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import TripView from "../TripView";
import { Trips } from "@/models/Trip";
import {
  SCREEN_MUTED_COLOR_DARK,
  SCREEN_MUTED_COLOR_LIGHT,
  SCREEN_TEXT_COLOR_DARK,
  SCREEN_TEXT_COLOR_LIGHT,
} from "@/constants/colors";

interface AccommodationsContainerProps {
  trips: Trips;
  setTrips: Dispatch<SetStateAction<Trips>>;
}

const AccommodationsContainer: FC<AccommodationsContainerProps> = ({
  trips,
  setTrips,
}) => {
  const scheme = useColorScheme();
  const isLight = scheme === "light";
  const textColor = isLight ? SCREEN_TEXT_COLOR_LIGHT : SCREEN_TEXT_COLOR_DARK;
  const mutedColor = isLight
    ? SCREEN_MUTED_COLOR_LIGHT
    : SCREEN_MUTED_COLOR_DARK;

  return (
    <View
      style={[
        styles.container,
        isLight ? styles.containerLight : styles.containerDark,
      ]}
    >
      <ScrollView contentContainerStyle={styles.content}>
        <Text
          style={[styles.screenTitle, { color: textColor }]}
          accessibilityRole="header"
        >
          Accommodations
        </Text>

        {trips.length === 0 ? (
          <View style={styles.empty}>
            <Ionicons name="bed-outline" size={40} color={mutedColor} />
            <Text style={[styles.emptyTitle, { color: textColor }]}>
              No trips yet
            </Text>
            <Text style={[styles.emptyText, { color: mutedColor }]}>
              Tap Add Accommodation to start planning your first trip.
            </Text>
          </View>
        ) : (
          trips.map((trip) => (
            <TripView
              key={trip.uuid}
              mode="accommodations"
              setTrips={setTrips}
              trip={trip}
            />
          ))
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    minWidth: "100%",
    maxWidth: "100%",
  },
  containerLight: {
    boxShadow: "0px -50px 50px -50px #AAAAAA inset",
  },
  containerDark: {
    boxShadow: "0px -50px 50px -50px #555555 inset",
  },
  content: {
    paddingTop: 20,
    alignItems: "center",
    minHeight: "100%",
    minWidth: "100%",
    maxWidth: "100%",
    paddingBottom: 120,
  },
  screenTitle: {
    width: "90%",
    maxWidth: 480,
    paddingHorizontal: 4,
    marginTop: 10,
    marginBottom: 4,
    fontFamily: "sans",
    fontWeight: "bold",
    fontSize: 28,
  },
  empty: {
    alignItems: "center",
    gap: 8,
    marginTop: 80,
    paddingHorizontal: 40,
  },
  emptyTitle: {
    fontFamily: "sans",
    fontWeight: "bold",
    fontSize: 17,
  },
  emptyText: {
    fontFamily: "sans",
    fontSize: 14,
    textAlign: "center",
  },
});

export default AccommodationsContainer;
