import Ionicons from "@expo/vector-icons/Ionicons";
import { Tabs } from "expo-router";
import useStorage from "@/hooks/useStorage";
import { createContext, Dispatch, SetStateAction } from "react";
import { Trips } from "@/models/Trip";
import SettingsModal from "@/components/SettingsModal";

interface TripContextType {
  trips: Trips;
  setTrips: Dispatch<SetStateAction<Trips>>;
}

export const TripContext = createContext<TripContextType>({
  trips: [],
  setTrips: () => {},
});

export default function TabLayout() {
  const [trips, setTrips] = useStorage("trips", []);

  return (
    <TripContext.Provider value={{ trips, setTrips }}>
      <SettingsModal setTrips={setTrips} />
      <Tabs initialRouteName="flights" screenOptions={{ headerShown: false }}>
        <Tabs.Screen
          name="flights"
          options={{
            title: "Flights",
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="airplane" size={size} color={color} />
            ),
          }}
        />
        <Tabs.Screen
          name="accommodations"
          options={{
            title: "Accommodations",
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="bed" size={size} color={color} />
            ),
          }}
        />
        <Tabs.Screen
          name="itinerary"
          options={{
            title: "Itinerary",
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="calendar" size={size} color={color} />
            ),
          }}
        />
        <Tabs.Screen
          name="index"
          options={{
            href: null,
          }}
        />
      </Tabs>
    </TripContext.Provider>
  );
}
